const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const photographerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    phone: { type: String },
    studioName: { type: String },
    logoUrl: { type: String },
    watermarkText: { type: String, default: "" },
    status: { type: String, enum: ["active", "disabled"], default: "active" },
    totalEvents: { type: Number, default: 0 },
    totalPhotos: { type: Number, default: 0 },
  },
  { timestamps: true }
);

photographerSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

photographerSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

module.exports = mongoose.model("Photographer", photographerSchema);
