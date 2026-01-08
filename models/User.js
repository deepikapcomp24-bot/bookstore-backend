const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  phone: { type: String, default: "" },
  place: { type: String, default: "" },
  age: { type: Number, default: null },
  education: { type: String, default: "" },
  profileImage: { type: String, default: "" },
  role: { type: String, enum: ["user", "admin"], default: "user" },
  rentedBooks: [{ type: mongoose.Schema.Types.ObjectId, ref: "Book" }],
}, { timestamps: true });

module.exports = mongoose.models.User || mongoose.model("User", userSchema);
