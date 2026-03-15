const mongoose = require("mongoose");

const guestRequestSchema = new mongoose.Schema(
  {
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true,
    },
    whatsappNumber: { type: String, required: true },
    selfiePath: { type: String },
    faceEmbedding: { type: [Number], default: [] },
    status: {
      type: String,
      enum: ["pending", "matched", "notified"],
      default: "pending",
    },
    matchedPhotos: [{ type: mongoose.Schema.Types.ObjectId, ref: "Photo" }],
    notifiedAt: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model("GuestRequest", guestRequestSchema);
