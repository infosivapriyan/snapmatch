const mongoose = require("mongoose");

const photoSchema = new mongoose.Schema(
  {
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true,
    },
    photographer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Photographer",
      required: true,
    },
    originalPath: { type: String, required: true },
    watermarkedPath: { type: String },
    filename: { type: String, required: true },
    size: { type: Number },
    faceIndexed: { type: Boolean, default: false },
    faceEmbeddings: { type: [Number], default: [] },
    downloadCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Photo", photoSchema);
