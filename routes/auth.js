const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const router = express.Router();

/* =========================
   PREDEFINED ADMIN
========================= */
const ADMIN_EMAIL = "admin@bookstore.com";
const ADMIN_PASSWORD = "admin123";

/* =========================
   REGISTER (USERS ONLY)
========================= */
router.post("/register", async (req, res) => {
  try {
    const {
      name,
      place,
      age,
      education,
      phone,
      email,
      password,
    } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      place,
      age,
      education,
      phone,
      email,
      password: hashedPassword,
      role: "user",
    });

    res.status(201).json({
      message: "User registered successfully",
      user: {
        id: user._id,
        role: user.role,
        email: user.email,
        name: user.name,
        place: user.place,
        age: user.age,
        education: user.education,
        phone: user.phone,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/* =========================
   LOGIN (ADMIN + USER)
========================= */
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    /* ===== ADMIN LOGIN ===== */
    if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      // 🔑 fixed admin token (HAS userId)
      const token = jwt.sign(
        {
          userId: "admin-id-0001",
          role: "admin",
        },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
      );

      return res.status(200).json({
        token,
        user: {
          id: "admin-id-0001",
          role: "admin",
          email: ADMIN_EMAIL,
          name: "Admin",
        },
      });
    }

    /* ===== USER LOGIN ===== */
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      {
        userId: user._id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(200).json({
      token,
      user: {
        id: user._id,
        role: user.role,
        email: user.email,
        name: user.name
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
