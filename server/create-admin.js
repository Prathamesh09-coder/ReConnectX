import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

dotenv.config();

// User Schema (same as in server.js)
const userSchema = new mongoose.Schema(
  {
    full_name: { type: String, required: true },
    batch_year: { type: Number, required: true },
    department: { type: String, required: true },
    email: { type: String, unique: true, required: true },
    password: { type: String, required: true },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    profile_photo_url: { type: String },
    job_title: { type: String },
    company: { type: String },
    location: { type: String },
    bio: { type: String },
    achievements: { type: String },
    linkedin_url: { type: String },
    github_url: { type: String },
    portfolio_url: { type: String },
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);

async function createAdmin() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/reconnectx", {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("✅ Connected to MongoDB");

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: "admin@reconnectx.com" });
    if (existingAdmin) {
      console.log("⚠️  Admin user already exists!");
      console.log(`   Email: ${existingAdmin.email}`);
      console.log(`   Role: ${existingAdmin.role}`);
      
      // Update to admin if not already
      if (existingAdmin.role !== "admin") {
        existingAdmin.role = "admin";
        await existingAdmin.save();
        console.log("✅ Updated existing user to admin role");
      }
      
      await mongoose.disconnect();
      return;
    }

    // Create admin user
    const adminPassword = process.env.ADMIN_PASSWORD || "admin123";
    const hashedPassword = await bcrypt.hash(adminPassword, 10);

    const admin = await User.create({
      full_name: "System Administrator",
      batch_year: 2020,
      department: "Administration",
      email: "admin@reconnectx.com",
      password: hashedPassword,
      role: "admin",
      bio: "System Administrator for ReConnectX Alumni Network",
    });

    console.log("✅ Admin user created successfully!");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("📧 Email: admin@reconnectx.com");
    console.log("🔑 Password: admin123 (or set ADMIN_PASSWORD env variable)");
    console.log("👤 Role: admin");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("⚠️  Please change the password after first login!");

    await mongoose.disconnect();
  } catch (error) {
    console.error("❌ Error creating admin:", error);
    process.exit(1);
  }
}

createAdmin();

