const express = require("express");
const path = require("path");
const fs = require("fs");
const Photo = require("../models/Photo");
const authenticate = require("../middleware/auth");

const router = express.Router();

// GET /api/photos/:photoId/download  (public — signed download)
router.get("/:photoId/download", async (req, res) => {
  try {
    const photo = await Photo.findById(req.params.photoId);
    if (!photo) return res.status(404).json({ success: false, message: "Photo not found" });

    const filePath = path.join(
      __dirname,
      "..",
      photo.watermarkedPath || photo.originalPath
    );

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ success: false, message: "File not found on server" });
    }

    await Photo.findByIdAndUpdate(req.params.photoId, { $inc: { downloadCount: 1 } });

    res.download(filePath, photo.filename || path.basename(filePath));
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/photos/:photoId  (metadata)
router.get("/:photoId", async (req, res) => {
  try {
    const photo = await Photo.findById(req.params.photoId).populate("event", "name");
    if (!photo) return res.status(404).json({ success: false, message: "Photo not found" });
    res.json({ success: true, data: photo });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/photos/:photoId (photographer only)
router.delete("/:photoId", authenticate(["photographer", "admin"]), async (req, res) => {
  try {
    const photo = await Photo.findOneAndDelete({
      _id: req.params.photoId,
      ...(req.user.role === "photographer" ? { photographer: req.user.id } : {}),
    });
    if (!photo) return res.status(404).json({ success: false, message: "Photo not found" });

    // Delete files
    [photo.originalPath, photo.watermarkedPath].forEach((p) => {
      if (p) {
        const fp = path.join(__dirname, "..", p);
        if (fs.existsSync(fp)) fs.unlinkSync(fp);
      }
    });

    res.json({ success: true, message: "Photo deleted" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
