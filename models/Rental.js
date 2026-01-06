const mongoose = require("mongoose");

const rentalSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  book: { type: mongoose.Schema.Types.ObjectId, ref: "Book", required: true },
  rentedAt: { type: Date, default: Date.now },
  returnDate: { type: Date },
  status: { type: String, enum: ["rented", "returned"], default: "rented" },
}, { timestamps: true });

module.exports = mongoose.models.Rental || mongoose.model("Rental", rentalSchema);
