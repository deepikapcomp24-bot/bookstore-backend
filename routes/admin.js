const express = require("express");
const Book = require("../models/Book");
const auth = require("../middleware/authMiddleware");
const adminAuth = require("../middleware/adminMiddleware");

const router = express.Router();

/* =========================
   ➕ ADD BOOK (ADMIN)
========================= */
router.post("/add-book", auth, adminAuth, async (req, res) => {
  try {
    const { title, author, genre, description, publicationYear, isbn, price, image } = req.body;

    // Validate required fields
    if (!title || !author || !isbn) {
      return res.status(400).json({ message: "Title, Author, and ISBN are required" });
    }

    // Check if book with same ISBN exists
    const existingBook = await Book.findOne({ isbn });
    if (existingBook) {
      return res.status(400).json({ message: "Book with this ISBN already exists" });
    }

    const book = await Book.create({
      title,
      author,
      genre,
      description,
      publicationYear,
      isbn,
      price,
      image,
      available: true,
      likes: 0,
      comments: [],
    });

    res.status(201).json({
      message: "Book added successfully",
      book,
    });
  } catch (error) {
    console.error("Add Book Error:", error);
    res.status(500).json({ message: "Server error while adding book" });
  }
});

/* =========================
   ✏️ UPDATE BOOK (ADMIN)
========================= */
router.put("/update-book/:id", auth, adminAuth, async (req, res) => {
  try {
    const book = await Book.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });

    if (!book)
      return res.status(404).json({ message: "Book not found" });

    res.json({
      message: "Book updated successfully",
      book,
    });
  } catch (error) {
    console.error("Update Book Error:", error);
    res.status(500).json({ message: "Server error while updating book" });
  }
});

/* =========================
   🗑 DELETE BOOK (ADMIN)
========================= */
router.delete("/delete-book/:id", auth, adminAuth, async (req, res) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);

    if (!book)
      return res.status(404).json({ message: "Book not found" });

    res.json({ message: "Book deleted successfully" });
  } catch (error) {
    console.error("Delete Book Error:", error);
    res.status(500).json({ message: "Server error while deleting book" });
  }
});

/* =========================
   📚 GET ALL BOOKS (ADMIN)
========================= */
router.get("/books", auth, adminAuth, async (req, res) => {
  try {
    const books = await Book.find().sort({ createdAt: -1 }); // latest first
    res.json(books);
  } catch (error) {
    console.error("Get Books Error:", error);
    res.status(500).json({ message: "Server error while fetching books" });
  }
});

module.exports = router;
