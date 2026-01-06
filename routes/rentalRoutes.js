const express = require("express");
const Rental = require("../models/Rental");
const Book = require("../models/Book"); // ✅ Import Book model
const auth = require("../middleware/authMiddleware");
const adminAuth = require("../middleware/adminMiddleware");

const router = express.Router();

/* =========================
   📦 GET ALL RENTALS (ADMIN)
========================= */
router.get("/", auth, adminAuth, async (req, res) => {
  try {
    const rentals = await Rental.find()
      .populate("user", "name email")        // populate user name & email
      .populate("book", "title author");     // populate book title & author

    res.json(rentals); // returns array
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch rentals" });
  }
});

/* =========================
   📚 REQUEST RENTAL (USER)
========================= */
router.post("/request", auth, async (req, res) => {
  const userId = req.user._id;
  const { bookId } = req.body;

  try {
    const book = await Book.findById(bookId);
    if (!book) return res.status(404).json({ message: "Book not found" });
    if (!book.available) return res.status(400).json({ message: "Book already rented" });

    // Create rental
    const rental = new Rental({
      user: userId,
      book: bookId,
      status: "rented", // or "requested" if you have approval workflow
    });
    await rental.save();

    // 🔹 Update book availability in DB
    book.available = false;
    await book.save();

    res.json({ message: "Rental requested successfully", rental });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Rental request failed" });
  }
});

/* =========================
   ✅ MARK AS RETURNED (ADMIN)
========================= */
router.put("/:id/return", auth, adminAuth, async (req, res) => {
  try {
    const rental = await Rental.findById(req.params.id).populate("book");
    if (!rental) return res.status(404).json({ message: "Rental not found" });

    rental.status = "returned";
    rental.returnDate = new Date();
    await rental.save();

    // 🔹 Make book available again
    if (rental.book) {
      rental.book.available = true;
      await rental.book.save();
    }

    res.json({ message: "Book marked as returned" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to update rental" });
  }
});

module.exports = router;
