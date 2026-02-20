// server.js (FULL MERGED)
// ------------------------------------------------------------------
// MERN backend for ReConnectX — includes:
// - User & Event schemas
// - Auth (signup, signin, me)
// - User CRUD (get all, get single, update, delete, role update)
// - Event CRUD (create, read, update, delete, register, unregister)
// - Dashboard stats
// - Twilio SMS send route
// ------------------------------------------------------------------

import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import twilio from "twilio";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// -------------------- MongoDB Connection --------------------
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/reconnectx";
mongoose
  .connect(MONGO_URI, {
    useNewUrlParser: true,
    
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

// -------------------- Twilio Client --------------------
const smsClient = twilio(process.env.TWILIO_SID || "", process.env.TWILIO_AUTH || "");

// -------------------- Schemas & Models --------------------

// User Schema
const userSchema = new mongoose.Schema(
  {
    full_name: { type: String, required: true },
    batch_year: { type: Number, required: true },
    department: { type: String, required: true },
    email: { type: String, unique: true, required: true },
    password: { type: String, required: true },
    role: { type: String, enum: ["user", "admin", "alumni", "aso_admin"], default: "user" },

    // Dynamic Profile Fields
    profile_photo_url: { type: String },
    job_title: { type: String },
    company: { type: String },
    location: { type: String },
    bio: { type: String },
    achievements: { type: String },
    linkedin_url: { type: String },
    github_url: { type: String },
    portfolio_url: { type: String },

    // Phone number for SMS notifications
    phone_number: { type: String },
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);

// Event Schema
const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    event_date: { type: Date, required: true },
    location: { type: String },
    organizer: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    attendees: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    max_attendees: { type: Number },
    status: {
      type: String,
      enum: ["upcoming", "ongoing", "completed", "cancelled"],
      default: "upcoming",
    },
  },
  { timestamps: true }
);

const Event = mongoose.model("Event", eventSchema);

// -------------------- JWT Helper --------------------
const generateToken = (user) =>
  jwt.sign({ id: user._id }, process.env.JWT_SECRET || "secretkey", {
    expiresIn: "7d",
  });

// -------------------- Middleware: Auth --------------------
const authMiddleware = async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ message: "No token provided" });

  const token = header.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "secretkey");
    req.user = await User.findById(decoded.id).select("-password");
    if (!req.user) return res.status(404).json({ message: "User not found" });
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

// -------------------- Middleware: Admin --------------------
const adminMiddleware = async (req, res, next) => {
  if (!req.user) return res.status(401).json({ message: "Authentication required" });
  if (req.user.role !== "admin") return res.status(403).json({ message: "Admin access required" });
  next();
};

// -------------------- ROUTES --------------------

// --- Auth Routes ---

// Signup
app.post("/api/auth/signup", async (req, res) => {
  try {
    const { full_name, batch_year, department, email, password, phone_number } = req.body;

    if (!full_name || !batch_year || !department || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: "Email already exists" });

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({
      full_name,
      batch_year,
      department,
      email,
      password: hashed,
      phone_number,
    });

    res.status(201).json({ message: "User created successfully", user: { ...user.toObject(), password: undefined } });
  } catch (err) {
    console.error("Signup error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// Signin
app.post("/api/auth/signin", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: "Email and password are required" });

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ message: "Invalid password" });

    const token = generateToken(user);
    res.json({
      message: "Login successful",
      token,
      user: {
        _id: user._id,
        full_name: user.full_name,
        email: user.email,
        department: user.department,
        batch_year: user.batch_year,
        role: user.role || "user",
        phone_number: user.phone_number || null,
      },
    });
  } catch (err) {
    console.error("Signin error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// Get current user
app.get("/api/auth/me", authMiddleware, (req, res) => {
  res.json({ user: req.user });
});

// --- User Routes ---

// Get all users (authenticated)
app.get("/api/users", authMiddleware, async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    console.error("Fetch users error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// Get single user by id (public)
app.get("/api/users/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!id || id === "undefined") return res.status(400).json({ message: "Invalid or missing user ID" });

    const user = await User.findById(id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    console.error("Error fetching user:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// Update profile (authenticated: user can update self; admin can update any)
app.put("/api/users/:id", authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    if (req.user._id.toString() !== id && req.user.role !== "admin") {
      return res.status(403).json({ message: "Unauthorized to edit this profile" });
    }

    const allowedFields = [
      "full_name",
      "batch_year",
      "department",
      "profile_photo_url",
      "job_title",
      "company",
      "location",
      "bio",
      "achievements",
      "linkedin_url",
      "github_url",
      "portfolio_url",
      "phone_number",
    ];

    const updateData = {};
    for (const key of allowedFields) {
      if (req.body[key] !== undefined) updateData[key] = req.body[key];
    }

    // Only admin can change role
    if (req.user.role === "admin" && req.body.role !== undefined) {
      if (["user", "admin", "alumni"].includes(req.body.role)) {
        updateData.role = req.body.role;
      }
    }

    const updated = await User.findByIdAndUpdate(id, updateData, { new: true }).select("-password");
    res.json({ message: "Profile updated successfully", user: updated });
  } catch (err) {
    console.error("Update user error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// Update user role (admin only)
app.put("/api/users/:id/role", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!role || !["user", "admin", "alumni"].includes(role)) {
      return res.status(400).json({ message: "Invalid role. Must be 'user', 'admin', or 'alumni'" });
    }

    // Prevent admin from demoting themselves
    if (req.user._id.toString() === id && role !== "admin") {
      return res.status(400).json({ message: "Cannot demote yourself from admin" });
    }

    const updated = await User.findByIdAndUpdate(id, { role }, { new: true }).select("-password");
    if (!updated) return res.status(404).json({ message: "User not found" });

    res.json({ message: "User role updated successfully", user: updated });
  } catch (err) {
    console.error("Update user role error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// Delete user (admin only)
app.delete("/api/users/:id", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    if (req.user._id.toString() === id) return res.status(400).json({ message: "Cannot delete your own account" });

    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: "User not found" });

    await User.findByIdAndDelete(id);
    res.json({ message: "User deleted successfully" });
  } catch (err) {
    console.error("Delete user error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// --- Dashboard Stats ---

app.get("/api/dashboard/stats", authMiddleware, async (req, res) => {
  try {
    const currentYear = new Date().getFullYear();
    const isAdmin = req.user.role === "admin";

    const alumni = await User.countDocuments();
    const students = await User.countDocuments({
      batch_year: { $gte: currentYear - 4 },
    });

    const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const endOfMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0);

    const eventsThisMonth = await Event.countDocuments({
      event_date: { $gte: startOfMonth, $lte: endOfMonth },
      status: "upcoming",
    });

    const stats = {
      alumni,
      students,
      events: eventsThisMonth,
    };

    if (isAdmin) {
      const totalEvents = await Event.countDocuments();
      const upcomingEvents = await Event.countDocuments({ status: "upcoming" });
      const completedEvents = await Event.countDocuments({ status: "completed" });
      const activeMembers = await User.countDocuments({
        updatedAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
      });
      const totalAdmins = await User.countDocuments({ role: "admin" });
      const totalUsers = await User.countDocuments({ role: "user" });

      Object.assign(stats, {
        totalEvents,
        upcomingEvents,
        completedEvents,
        activeMembers,
        totalAdmins,
        totalUsers,
      });
    }

    res.json(stats);
  } catch (err) {
    console.error("Dashboard stats error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// --- Event Routes ---

// Get upcoming events
app.get("/api/events/upcoming", authMiddleware, async (req, res) => {
  try {
    const events = await Event.find({
      event_date: { $gte: new Date() },
      status: "upcoming",
    })
      .sort({ event_date: 1 })
      .limit(10)
      .populate("organizer", "full_name email");

    res.json(events);
  } catch (err) {
    console.error("Fetch upcoming events error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// Get all events (authenticated)
app.get("/api/events", authMiddleware, async (req, res) => {
  try {
    const events = await Event.find()
      .sort({ event_date: -1 })
      .populate("organizer", "full_name email")
      .populate("attendees", "full_name email batch_year department");

    if (req.user.role === "admin") {
      res.json({ message: "Events retrieved successfully", events, count: events.length });
    } else {
      const publicEvents = events.map((event) => ({
        ...event.toObject(),
        attendees: event.attendees.length,
      }));
      res.json(publicEvents);
    }
  } catch (err) {
    console.error("Fetch events error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// Create event (admin only)
app.post("/api/events", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { title, description, event_date, location, max_attendees, status } = req.body;

    if (!title || !event_date) {
      return res.status(400).json({ message: "Title and event date are required" });
    }

    const event = await Event.create({
      title,
      description,
      event_date,
      location,
      max_attendees,
      status: status || "upcoming",
      organizer: req.user._id,
    });

    await event.populate("organizer", "full_name email");

    res.status(201).json({ message: "Event created successfully", event });
  } catch (err) {
    console.error("Create event error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// Update event (admin only)
app.put("/api/events/:id", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });

    const allowedFields = ["title", "description", "event_date", "location", "max_attendees", "status"];
    const updateData = {};
    for (const key of allowedFields) {
      if (req.body[key] !== undefined) updateData[key] = req.body[key];
    }

    const updated = await Event.findByIdAndUpdate(req.params.id, updateData, { new: true })
      .populate("organizer", "full_name email")
      .populate("attendees", "full_name email batch_year department");

    res.json({ message: "Event updated successfully", event: updated });
  } catch (err) {
    console.error("Update event error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// Delete event (admin only)
app.delete("/api/events/:id", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });

    await Event.findByIdAndDelete(req.params.id);
    res.json({ message: "Event deleted successfully" });
  } catch (err) {
    console.error("Delete event error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// Register for event (attend)
app.post("/api/events/:id/register", authMiddleware, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });

    // Check if already registered
    if (event.attendees.some((a) => a.toString() === req.user._id.toString())) {
      return res.status(400).json({ message: "Already registered for this event" });
    }

    // Check max attendees
    if (event.max_attendees && event.attendees.length >= event.max_attendees) {
      return res.status(400).json({ message: "Event is full" });
    }

    event.attendees.push(req.user._id);
    await event.save();

    // Optionally populate organizer when returning
    const populated = await Event.findById(event._id).populate("organizer", "full_name email");

    res.json({ message: "Successfully registered", event: populated });
  } catch (err) {
    console.error("Register event error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// Unregister from event
app.post("/api/events/:id/unregister", authMiddleware, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });

    event.attendees = event.attendees.filter((attendeeId) => attendeeId.toString() !== req.user._id.toString());
    await event.save();

    res.json({ message: "Successfully unregistered from event", event });
  } catch (err) {
    console.error("Unregister event error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// Send SMS after registration (requires TWILIO env variables)
app.post("/api/events/:id/send-sms", authMiddleware, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    const user = await User.findById(req.user._id);

    if (!event || !user) return res.status(404).json({ message: "Event or user not found" });
    if (!user.phone_number) return res.status(400).json({ message: "User has no phone number saved" });

    const messageBody = `
ReConnectX • Event Registration Confirmed 🎉

Event: ${event.title}
Date: ${event.event_date ? new Date(event.event_date).toLocaleString() : "TBD"}
Location: ${event.location || "Not Provided"}

Thank you for registering!
    `;

    // send SMS using Twilio
    await smsClient.messages.create({
      body: messageBody,
      from: process.env.TWILIO_PHONE,
      to: user.phone_number,
    });

    res.json({ message: "SMS sent successfully" });
  } catch (err) {
    console.error("SMS error:", err);
    res.status(500).json({ message: "Failed to send SMS" });
  }
});

// --- Health check
app.get("/", (req, res) => {
  res.send("ReConnectX API is running");
});

// -------------------- Start Server --------------------
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
