const Admin = require("../models/Admin");

async function seedAdmin() {
  try {
    const email = process.env.ADMIN_EMAIL || "admin@photoevent.ai";
    const existing = await Admin.findOne({ email });
    if (!existing) {
      await Admin.create({
        email,
        password: process.env.ADMIN_PASSWORD || "Admin@123",
        name: "Super Admin",
      });
      console.log(`✅ Default admin created: ${email} / Admin@123`);
    }
  } catch (err) {
    console.warn("Seed admin warning:", err.message);
  }
}

module.exports = { seedAdmin };
