const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

/* =========================
   CORS Middleware
========================= */
// Allow Vite frontend (localhost:5173) to call backend


// Parse JSON body
app.use(express.json());

/* =========================
   MongoDB Connection
========================= */
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("❌ MongoDB connection error:", err.message));

/* =========================
   Routes
========================= */
app.use("/api/auth", require("./routes/auth"));           // Auth: login/register
app.use("/api/books", require("./routes/books"));        // Books
app.use("/api/users", require("./routes/users"));        // Users/Profile/Admin
app.use("/api/rentals", require("./routes/rentalRoutes"));// Rentals (User)
app.use("/api/admin/rentals", require("./routes/adminRentalRoutes")); // Rentals (Admin)

/* =========================
   Health Check
========================= */
app.get("/", (req, res) => res.send("📚 Bookstore API is running..."));

app.get("/health", (req, res) =>
  res.json({ status: "OK", serverTime: new Date() })
);

/* =========================
   404 Handler
========================= */
app.use((req, res) =>
  res.status(404).json({ success: false, message: "Route not found" })
);

/* =========================
   Global Error Handler
========================= */
app.use((err, req, res, next) => {
  console.error("🔥 Server Error:", err.stack);
  res.status(500).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
});

/* =========================
   Start Server
========================= */
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
