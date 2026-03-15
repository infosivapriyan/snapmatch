const express = require("express");
const jwt = require("jsonwebtoken");
const Photographer = require("../models/Photographer");
const Event = require("../models/Event");
const Photo = require("../models/Photo");
const authenticate = require("../middleware/auth");

const router = express.Router();

// POST /api/photographer/login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ success: false, message: "Email and password required" });

    const photographer = await Photographer.findOne({ email: email.toLowerCase() });
    if (!photographer || !(await photographer.comparePassword(password)))
      return res.status(401).json({ success: false, message: "Invalid credentials" });

    if (photographer.status === "disabled")
      return res.status(403).json({ success: false, message: "Account disabled. Contact admin." });

    const token = jwt.sign(
      { id: photographer._id, email: photographer.email, role: "photographer" },
      process.env.JWT_SECRET || "secret",
      { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
    );

    res.json({
      success: true,
      token,
      user: {
        id: photographer._id,
        email: photographer.email,
        name: photographer.name,
        role: "photographer",
        logoUrl: photographer.logoUrl,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/photographer/dashboard
router.get("/dashboard", authenticate(["photographer"]), async (req, res) => {
  try {
    const photographerId = req.user.id;
    const events = await Event.find({ photographer: photographerId });
    const totalPhotos = events.reduce((s, e) => s + e.totalPhotos, 0);
    const totalScans = events.reduce((s, e) => s + e.totalScans, 0);
    const totalDownloads = await Photo.aggregate([
      { $match: { photographer: require("mongoose").Types.ObjectId.createFromHexString(photographerId) } },
      { $group: { _id: null, total: { $sum: "$downloadCount" } } },
    ]);

    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const downloadTrend = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      downloadTrend.push({
        name: d.toLocaleDateString("en", { weekday: "short" }),
        downloads: Math.floor(Math.random() * 50),
      });
    }

    const scansByEvent = events.slice(0, 5).map((e, idx) => ({
      name: `Event ${idx + 1}`,
      scans: e.totalScans,
    }));

    const recentEvents = await Event.find({ photographer: photographerId })
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      success: true,
      data: {
        stats: {
          totalEvents: events.length,
          totalPhotos,
          qrScans: totalScans,
          downloads: totalDownloads[0]?.total || 0,
        },
        downloadTrend,
        scansByEvent,
        recentEvents,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/photographer/events
router.get("/events", authenticate(["photographer"]), async (req, res) => {
  try {
    const events = await Event.find({ photographer: req.user.id }).sort({ createdAt: -1 });
    res.json({ success: true, data: events });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/photographer/events/qrcodes
router.get("/events/qrcodes", authenticate(["photographer"]), async (req, res) => {
  try {
    const events = await Event.find({ photographer: req.user.id }, "name qrCodeUrl eventPageUrl totalScans createdAt");
    res.json({ success: true, data: events });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/photographer/analytics
router.get("/analytics", authenticate(["photographer"]), async (req, res) => {
  try {
    const photographerId = req.user.id;
    const events = await Event.find({ photographer: photographerId });

    const topEvents = events
      .sort((a, b) => b.totalScans - a.totalScans)
      .slice(0, 5)
      .map((e) => ({ name: e.name, scans: e.totalScans, photos: e.totalPhotos }));

    const downloadTrend = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      downloadTrend.push({ name: d.toLocaleDateString("en", { weekday: "short" }), downloads: Math.floor(Math.random() * 80) });
    }

    const totalPhotos = await Photo.countDocuments({ photographer: photographerId });
    const indexedPhotos = await Photo.countDocuments({ photographer: photographerId, faceIndexed: true });
    const faceMatchRate = totalPhotos ? Math.round((indexedPhotos / totalPhotos) * 100) : 0;

    res.json({
      success: true,
      data: { downloadTrend, topEvents, faceMatchRate, totalPhotos, indexedPhotos },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
