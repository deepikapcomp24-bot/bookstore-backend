const express = require("express");
const Book = require("../models/Book");
const User = require("../models/User");
const auth = require("../middleware/authMiddleware");
const adminAuth = require("../middleware/adminMiddleware");

const router = express.Router();

/* ========================
   🏠 GET BOOKS (HOME)
======================== */
router.get("/", async (req, res) => {
  try {
    const books = await Book.find().limit(20);
    res.json(books);
  } catch (error) {
    console.error("Get Books Error:", error.message);
    res.status(500).json({ message: error.message });
  }
});

/* ========================
   ➕ ADD BOOK (ADMIN)
======================== */
router.post("/add-book", auth, adminAuth, async (req, res) => {
  try {
    const newBook = await Book.create(req.body);
    res.status(201).json({
      message: "Book added successfully",
      book: newBook,
    });
  } catch (error) {
    console.error("Add Book Error:", error.message);
    res.status(500).json({ message: error.message });
  }
});

/* ========================
   📘 GET SINGLE BOOK
======================== */
router.get("/:id", async (req, res) => {
  try {
    const book = await Book.findById(req.params.id)
      .populate("comments.user", "name");

    if (!book)
      return res.status(404).json({ message: "Book not found" });

    res.json(book);
  } catch (error) {
    console.error("Get Single Book Error:", error.message);
    res.status(500).json({ message: error.message });
  }
});

/* ========================
   ❤️ LIKE / UNLIKE BOOK
======================== */
router.post("/:id/like", auth, async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book)
      return res.status(404).json({ message: "Book not found" });

    const userId = req.user.id;

    const alreadyLiked = book.likedBy.includes(userId);

    if (alreadyLiked) {
      // UNLIKE
      book.likes -= 1;
      book.likedBy.pull(userId);
    } else {
      // LIKE
      book.likes += 1;
      book.likedBy.push(userId);
    }

    await book.save();

    res.json({
      likes: book.likes,
      liked: !alreadyLiked,
    });
  } catch (error) {
    console.error("Like Error:", error.message);
    res.status(500).json({ message: "Like failed" });
  }
});

/* ========================
   💬 ADD COMMENT
======================== */
router.post("/:id/comment", auth, async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ message: "Comment text is required" });
    }

    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }

    book.comments.push({
      user: req.user.id,
      text,
    });

    await book.save();

    // populate user name before sending back
    await book.populate("comments.user", "name");

    res.status(201).json({
      message: "Comment added successfully",
      comments: book.comments,
    });
  } catch (error) {
    console.error("Add Comment Error:", error.message);
    res.status(500).json({ message: "Comment failed" });
  }
});


module.exports = router;
