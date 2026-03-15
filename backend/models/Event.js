const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    photographer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Photographer",
      required: true,
    },
    name: { type: String, required: true },
    date: { type: Date },
    location: { type: String },
    watermarkText: { type: String, default: "" },
    logoUrl: { type: String },
    qrCodeUrl: { type: String },
    eventPageUrl: { type: String },
    totalPhotos: { type: Number, default: 0 },
    totalScans: { type: Number, default: 0 },
    status: { type: String, enum: ["active", "archived"], default: "active" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Event", eventSchema);
