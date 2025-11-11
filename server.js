// server/server.js
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();

// Middleware
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());

// MongoDB connection
mongoose
  .connect("mongodb://localhost:27017/localhelp")
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.error("❌ DB Error:", err));

// ==================== MODELS ==================== //
import mongoosePkg from "mongoose";
const { Schema, model } = mongoosePkg;

const userSchema = new Schema({
  name: String,
  email: String,
  password: String,
  role: { type: String, default: "user" },
});

const vendorSchema = new Schema({
  name: String,
  email: String,
  password: String,
  service: String,
  role: { type: String, default: "vendor" },
});

const User = mongoose.models.User || model("User", userSchema);
const Vendor = mongoose.models.Vendor || model("Vendor", vendorSchema);

// ==================== ADMIN ==================== //
const ADMIN = {
  email: "admin@localhelp.com",
  password: "Admin@123",
  name: "System Admin",
};

// ==================== ROUTES ==================== //

// Get all users
app.get("/api/admin/users", async (req, res) => {
  try {
    const users = await User.find({}, "name email role");
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch users" });
  }
});

// Get all vendors
app.get("/api/admin/vendors", async (req, res) => {
  try {
    const vendors = await Vendor.find({}, "name email role service");
    res.json(vendors);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch vendors" });
  }
});

// Admin login
app.post("/api/admin/login", (req, res) => {
  const { email, password } = req.body;
  if (email === ADMIN.email && password === ADMIN.password) {
    return res.json({ success: true, admin: ADMIN });
  } else {
    return res.status(401).json({ success: false, message: "Invalid admin credentials" });
  }
});

// User registration
app.post("/api/user/register", async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ error: "User already exists" });

    await User.create({ name, email, password, role: "user" });
    res.status(201).json({ message: "User registered" });
  } catch (err) {
    console.log(err);
    res.status(400).json({ error: "Registration failed" });
  }
});

// User login
app.post("/api/user/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email, password });
    if (!user) return res.status(404).json({ message: "Invalid credentials" });
    res.json({ name: user.name, email: user.email });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// Vendor login route
app.post("/api/vendor/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    const vendor = await Vendor.findOne({ email, password });
    if (!vendor)
      return res.status(404).json({ message: "Invalid vendor credentials" });

    // Send only required fields
    res.json({ name: vendor.name, email: vendor.email });
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: "Login failed" });
  }
});


// Vendor registration
app.post("/api/vendor/register", async (req, res) => {
  const { name, email, password, service } = req.body;
  try {
    const existing = await Vendor.findOne({ email });
    if (existing) return res.status(400).json({ error: "Vendor already exists" });

    await Vendor.create({ name, email, password, service, role: "vendor" });
    res.status(201).json({ message: "Vendor registered" });
  } catch (err) {
    res.status(400).json({ error: "Vendor registration failed" });
  }
});

// ✅ User login route
app.post("/api/user/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email, password });
    if (!user) return res.status(404).json({ message: "Invalid credentials" });
    res.status(200).json({ message: "Login successful", user });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// ✅ Vendor login route
app.post("/api/vendor/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    const vendor = await Vendor.findOne({ email, password });
    if (!vendor) return res.status(404).json({ message: "Invalid credentials" });
    res.status(200).json({ message: "Login successful", vendor });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// ==================== START SERVER ==================== //
const PORT = 5006;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
