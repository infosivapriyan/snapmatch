const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const QRCode = require("qrcode");
const axios = require("axios");
const { v4: uuidv4 } = require("uuid");
const Event = require("../models/Event");
const Photo = require("../models/Photo");
const GuestRequest = require("../models/GuestRequest");
const authenticate = require("../middleware/auth");

const router = express.Router();

// Multer setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = file.fieldname === "logo" ? "./uploads/logos" : "./uploads/photos";
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, `${uuidv4()}${path.extname(file.originalname)}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|heic|webp/i;
    if (allowed.test(path.extname(file.originalname))) cb(null, true);
    else cb(new Error("Only image files are allowed"));
  },
});

const selfieStorage = multer.diskStorage({
  destination: "./uploads/selfies",
  filename: (req, file, cb) => cb(null, `${uuidv4()}${path.extname(file.originalname)}`),
});
const selfieUpload = multer({ storage: selfieStorage, limits: { fileSize: 10 * 1024 * 1024 } });

// GET /api/events/:eventId  (public — for guest QR scan)
router.get("/:eventId", async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId).populate("photographer", "name logoUrl");
    if (!event) return res.status(404).json({ success: false, message: "Event not found" });
    await Event.findByIdAndUpdate(req.params.eventId, { $inc: { totalScans: 1 } });
    res.json({
      success: true,
      data: {
        id: event._id,
        name: event.name,
        date: event.date,
        location: event.location,
        photographerName: event.photographer?.name,
        photographerLogo: event.photographer?.logoUrl,
        qrCodeUrl: event.qrCodeUrl,
        totalPhotos: event.totalPhotos,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/events  — create event + generate QR
router.post("/", authenticate(["photographer"]), upload.single("logo"), async (req, res) => {
  try {
    const { name, date, location, watermarkText } = req.body;
    if (!name) return res.status(400).json({ success: false, message: "Event name is required" });

    const event = await Event.create({
      photographer: req.user.id,
      name,
      date: date ? new Date(date) : undefined,
      location,
      watermarkText,
      logoUrl: req.file ? `/uploads/logos/${req.file.filename}` : null,
    });

    // Generate QR code
    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
    const eventPageUrl = `${frontendUrl}/event/${event._id}`;
    const qrDir = "./uploads/qrcodes";
    const qrFilename = `qr-${event._id}.png`;
    const qrPath = path.join(qrDir, qrFilename);

    await QRCode.toFile(qrPath, eventPageUrl, {
      color: { dark: "#000000", light: "#FFFFFF" },
      width: 512,
      margin: 2,
    });

    const qrCodeUrl = `/uploads/qrcodes/${qrFilename}`;
    await Event.findByIdAndUpdate(event._id, { eventPageUrl, qrCodeUrl });

    // Update photographer stats
    const Photographer = require("../models/Photographer");
    await Photographer.findByIdAndUpdate(req.user.id, { $inc: { totalEvents: 1 } });

    res.status(201).json({
      success: true,
      data: {
        eventId: event._id,
        name: event.name,
        eventPageUrl,
        qrCodeUrl,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/events/:id/photos — list photos for event
router.get("/:id/photos", authenticate(["photographer", "admin"]), async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: "Event not found" });

    const photos = await Photo.find({ event: req.params.id }).sort({ createdAt: -1 });
    res.json({ success: true, data: photos });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/events/:id/photos — bulk photo upload + trigger AI indexing
router.post(
  "/:id/photos",
  authenticate(["photographer"]),
  upload.array("photos", 100),
  async (req, res) => {
    try {
      const event = await Event.findOne({ _id: req.params.id, photographer: req.user.id });
      if (!event) return res.status(404).json({ success: false, message: "Event not found" });
      if (!req.files || req.files.length === 0)
        return res.status(400).json({ success: false, message: "No files uploaded" });

      const Photographer = require("../models/Photographer");
      const photographer = await Photographer.findById(req.user.id);
      const watermarkText = event.watermarkText || photographer?.watermarkText || photographer?.name || "";

      const savedPhotos = [];
      for (const file of req.files) {
        // Apply watermark via Python service
        let watermarkedPath = `/uploads/photos/${file.filename}`;
        try {
          const pythonUrl = process.env.PYTHON_SERVICE_URL || "http://localhost:8000";
          const wm = await axios.post(`${pythonUrl}/watermark`, {
            image_path: `../backend/uploads/photos/${file.filename}`,
            text: watermarkText,
            logo_path: event.logoUrl ? `../backend${event.logoUrl}` : null,
          }, { timeout: 120000 });
          if (wm.data.success) {
            watermarkedPath = `/uploads/watermarked/${path.basename(wm.data.output_path)}`;
          }
        } catch (e) {
          console.warn("Watermark service unavailable, using original:", e.message);
        }

        const photo = await Photo.create({
          event: event._id,
          photographer: req.user.id,
          originalPath: `/uploads/photos/${file.filename}`,
          watermarkedPath,
          filename: file.originalname,
          size: file.size,
        });
        savedPhotos.push(photo._id);

        // Trigger face indexing asynchronously
        setImmediate(async () => {
          try {
            const pythonUrl = process.env.PYTHON_SERVICE_URL || "http://localhost:8000";
            const resp = await axios.post(`${pythonUrl}/index-face`, {
              photo_id: photo._id.toString(),
              image_path: `../backend/uploads/photos/${file.filename}`,
            }, { timeout: 180000 });

            if (resp.data.success) {
              await Photo.findByIdAndUpdate(photo._id, {
                faceIndexed: true,
                faceEmbeddings: resp.data.embedding || [],
              });
              // Check pending guest requests for this event  
              await checkPendingGuests(event._id);
            }
          } catch (e) {
            console.warn("Face indexing failed for", file.filename, e.message);
          }
        });
      }

      await Event.findByIdAndUpdate(event._id, { $inc: { totalPhotos: req.files.length } });
      await Photographer.findByIdAndUpdate(req.user.id, { $inc: { totalPhotos: req.files.length } });

      res.json({
        success: true,
        message: `${req.files.length} photo(s) uploaded. AI indexing started.`,
        count: req.files.length,
        photoIds: savedPhotos,
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

// POST /api/events/:eventId/search — guest face search
router.post("/:eventId/search", selfieUpload.single("selfie"), async (req, res) => {
  try {
    const { whatsappNumber } = req.body;
    const event = await Event.findById(req.params.eventId);
    if (!event) return res.status(404).json({ success: false, message: "Event not found" });

    if (!req.file) return res.status(400).json({ success: false, message: "Selfie is required" });

    const pythonUrl = process.env.PYTHON_SERVICE_URL || "http://localhost:8000";

    // Search faces via Python service
    let matchedPhotos = [];
    let guestEmbedding = [];
    try {
      const searchResp = await axios.post(`${pythonUrl}/search-face`, {
        selfie_path: `../backend/uploads/selfies/${req.file.filename}`,
        event_id: req.params.eventId,
      }, { timeout: 120000 });

      if (searchResp.data.success) {
        guestEmbedding = searchResp.data.embedding || [];
        const photoIds = searchResp.data.matched_photo_ids || [];
        matchedPhotos = await Photo.find({ _id: { $in: photoIds }, event: req.params.eventId });
      }
    } catch (e) {
      console.warn("Face search service unavailable:", e.message);
    }

    if (matchedPhotos.length > 0) {
      const baseUrl = `${req.protocol}://${req.get("host")}`;
      return res.json({
        success: true,
        matched: true,
        photos: matchedPhotos.map((p) => ({
          id: p._id,
          url: `${baseUrl}${p.watermarkedPath || p.originalPath}`,
          downloadUrl: `${baseUrl}/api/photos/${p._id}/download`,
        })),
      });
    }

    // No match — store for later notification
    if (whatsappNumber) {
      await GuestRequest.create({
        event: req.params.eventId,
        whatsappNumber,
        selfiePath: `./uploads/selfies/${req.file.filename}`,
        faceEmbedding: guestEmbedding,
        status: "pending",
      });
    }

    res.json({ success: true, matched: false, photos: [], message: "No photos found yet. You'll be notified on WhatsApp." });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/events/:eventId/notify — register for WhatsApp notification
router.post("/:eventId/notify", async (req, res) => {
  try {
    const { whatsappNumber } = req.body;
    if (!whatsappNumber) return res.status(400).json({ success: false, message: "WhatsApp number required" });

    const event = await Event.findById(req.params.eventId);
    if (!event) return res.status(404).json({ success: false, message: "Event not found" });

    await GuestRequest.create({
      event: req.params.eventId,
      whatsappNumber,
      status: "pending",
    });

    res.json({ success: true, message: "You will be notified on WhatsApp when your photos are available." });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Helper: check pending guests after new photos indexed
async function checkPendingGuests(eventId) {
  try {
    const pythonUrl = process.env.PYTHON_SERVICE_URL || "http://localhost:8000";
    const pendingGuests = await GuestRequest.find({ event: eventId, status: "pending" });
    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";

    for (const guest of pendingGuests) {
      if (!guest.faceEmbedding?.length) continue;
      try {
        const matchResp = await axios.post(`${pythonUrl}/search-face`, {
          embedding: guest.faceEmbedding,
          event_id: eventId.toString(),
        }, { timeout: 30000 });

        if (matchResp.data.success && matchResp.data.matched_photo_ids?.length > 0) {
          await GuestRequest.findByIdAndUpdate(guest._id, {
            status: "matched",
            matchedPhotos: matchResp.data.matched_photo_ids,
          });
          await sendWhatsAppNotification(
            guest.whatsappNumber,
            `Your photos from the event are ready! View them here: ${frontendUrl}/event/${eventId}`
          );
          await GuestRequest.findByIdAndUpdate(guest._id, { status: "notified", notifiedAt: new Date() });
        }
      } catch (e) {
        console.warn("Guest match check failed:", e.message);
      }
    }
  } catch (e) {
    console.warn("checkPendingGuests error:", e.message);
  }
}

// Helper: send WhatsApp message
async function sendWhatsAppNotification(phone, message) {
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (!token || !phoneNumberId || token === "your_whatsapp_access_token") {
    console.log(`[WhatsApp MOCK] To: ${phone} | Msg: ${message}`);
    return;
  }
  await axios.post(
    `${process.env.WHATSAPP_API_URL}/${phoneNumberId}/messages`,
    {
      messaging_product: "whatsapp",
      to: phone.replace(/\D/g, ""),
      type: "text",
      text: { body: message },
    },
    { headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" } }
  );
}

module.exports = router;
