const express = require("express");
const jwt = require("jsonwebtoken");
const Admin = require("../models/Admin");
const Photographer = require("../models/Photographer");
const Event = require("../models/Event");
const Photo = require("../models/Photo");
const authenticate = require("../middleware/auth");

const router = express.Router();

// POST /api/admin/login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ success: false, message: "Email and password required" });

    const admin = await Admin.findOne({ email: email.toLowerCase() });
    if (!admin || !(await admin.comparePassword(password)))
      return res.status(401).json({ success: false, message: "Invalid credentials" });

    const token = jwt.sign(
      { id: admin._id, email: admin.email, role: "admin" },
      process.env.JWT_SECRET || "secret",
      { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
    );

    res.json({ success: true, token, user: { id: admin._id, email: admin.email, name: admin.name, role: "admin" } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/admin/dashboard/stats
router.get("/dashboard/stats", authenticate(["admin"]), async (req, res) => {
  try {
    const [totalPhotographers, totalEvents, totalPhotos, totalScans] = await Promise.all([
      Photographer.countDocuments(),
      Event.countDocuments(),
      Photo.countDocuments(),
      Event.aggregate([{ $group: { _id: null, total: { $sum: "$totalScans" } } }]),
    ]);

    // Monthly upload trend (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const uploadTrend = await Photo.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
          photos: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Weekly scan trend
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const scanTrend = await Event.aggregate([
      { $match: { updatedAt: { $gte: weekAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$updatedAt" } },
          scans: { $sum: "$totalScans" },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const recentActivity = await Event.find()
      .populate("photographer", "name")
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      success: true,
      data: {
        stats: {
          totalPhotographers,
          totalEvents,
          photosUploaded: totalPhotos,
          qrScans: totalScans[0]?.total || 0,
        },
        uploadTrend,
        scanTrend,
        recentActivity: recentActivity.map((e) => ({
          event: `Event created: ${e.name}`,
          photographer: e.photographer?.name || "Unknown",
          time: e.createdAt,
        })),
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/admin/photographers
router.get("/photographers", authenticate(["admin"]), async (req, res) => {
  try {
    const { search, page = 1, limit = 20 } = req.query;
    const query = {};
    if (search) {
      query.$or = [
        { name: new RegExp(search, "i") },
        { email: new RegExp(search, "i") },
        { phone: new RegExp(search, "i") },
      ];
    }
    const photographers = await Photographer.find(query)
      .select("-password")
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ createdAt: -1 });
    const total = await Photographer.countDocuments(query);
    res.json({ success: true, data: photographers, total });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/admin/photographers
router.post("/photographers", authenticate(["admin"]), async (req, res) => {
  try {
    const { name, email, phone, password, studioName } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ success: false, message: "Name, email and password are required" });

    const exists = await Photographer.findOne({ email: email.toLowerCase() });
    if (exists) return res.status(400).json({ success: false, message: "Email already registered" });

    const photographer = await Photographer.create({ name, email, phone, password, studioName });
    res.status(201).json({
      success: true,
      message: "Photographer created successfully",
      data: { id: photographer._id, name: photographer.name, email: photographer.email },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/admin/photographers/:id
router.get("/photographers/:id", authenticate(["admin"]), async (req, res) => {
  try {
    const photographer = await Photographer.findById(req.params.id).select("-password");
    if (!photographer) return res.status(404).json({ success: false, message: "Not found" });
    const events = await Event.find({ photographer: req.params.id }).sort({ createdAt: -1 }).limit(5);
    res.json({ success: true, data: { ...photographer.toObject(), recentEvents: events } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PATCH /api/admin/photographers/:id
router.patch("/photographers/:id", authenticate(["admin"]), async (req, res) => {
  try {
    const { name, email, phone, status, studioName } = req.body;
    const photographer = await Photographer.findByIdAndUpdate(
      req.params.id,
      { $set: { name, email, phone, status, studioName } },
      { new: true }
    ).select("-password");
    if (!photographer) return res.status(404).json({ success: false, message: "Not found" });
    res.json({ success: true, data: photographer });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/admin/photographers/:id
router.delete("/photographers/:id", authenticate(["admin"]), async (req, res) => {
  try {
    await Photographer.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Photographer deleted" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/admin/events
router.get("/events", authenticate(["admin"]), async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const events = await Event.find()
      .populate("photographer", "name email")
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ createdAt: -1 });
    const total = await Event.countDocuments();
    res.json({ success: true, data: events, total });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/admin/storage/stats
router.get("/storage/stats", authenticate(["admin"]), async (req, res) => {
  try {
    const photos = await Photo.find({}, "size photographer");
    const totalSizeBytes = photos.reduce((sum, p) => sum + (p.size || 0), 0);

    const perPhotographer = await Photo.aggregate([
      { $group: { _id: "$photographer", totalPhotos: { $sum: 1 }, totalSize: { $sum: "$size" } } },
    ]);
    await Photographer.populate(perPhotographer, { path: "_id", select: "name" });

    res.json({
      success: true,
      data: {
        totalUsedGB: (totalSizeBytes / 1e9).toFixed(2),
        totalPhotos: photos.length,
        totalEvents: await Event.countDocuments(),
        perPhotographer: perPhotographer.map((p) => ({
          name: p._id?.name || "Unknown",
          photos: p.totalPhotos,
          sizeGB: (p.totalSize / 1e9).toFixed(2),
        })),
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
