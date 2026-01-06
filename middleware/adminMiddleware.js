const adminAuth = (req, res, next) => {
  try {
    // authMiddleware must run first
    if (!req.user) {
      return res.status(401).json({
        message: "Not authorized",
      });
    }

    // Check admin role
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Admin access only",
      });
    }

    next();
  } catch (error) {
    console.error("🔥 Admin Middleware Error:", error.message);
    res.status(500).json({
      message: "Admin authorization failed",
    });
  }
};

module.exports = adminAuth;
