const express = require("express");
const User = require("../models/User");
const auth = require("../middleware/authMiddleware");
const adminAuth = require("../middleware/adminMiddleware");

const router = express.Router();

/* =========================
   👑 ADMIN: GET ALL USERS
========================= */
router.get("/", auth, adminAuth, async (req, res) => {
  try {
    const users = await User.find().select(
      "name place education age phone email role createdAt"
    );

    res.status(200).json({ users });
  } catch (error) {
    console.error("Error fetching users:", error.message);
    res.status(500).json({ message: "Server error" });
  }
});

/* =========================
   👤 USER: GET PROFILE
========================= */
router.get("/profile", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json(user);
  } catch (error) {
    console.error("Error fetching profile:", error.message);
    res.status(500).json({ message: "Server error" });
  }
});

/* =========================
   ✏️ USER: UPDATE PROFILE
========================= */
router.put("/profile", auth, async (req, res) => {
  try {
    const allowedFields = [
      "name",
      "place",
      "age",
      "phone",
      "education",
      "profileImage",
    ];

    const updates = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      updates,
      { new: true }
    ).select("-password");

    res.status(200).json(updatedUser);
  } catch (error) {
    console.error("Error updating profile:", error.message);
    res.status(500).json({ message: "Profile update failed" });
  }
});

module.exports = router;
