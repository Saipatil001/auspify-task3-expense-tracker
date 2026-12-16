// models/Transaction.js — one income or expense entry, owned by one user
const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: { type: String, enum: ["income", "expense"], required: [true, "Type is required"] },
    title: { type: String, required: [true, "Title is required"], trim: true, maxlength: [80, "Title is too long"] },
    amount: { type: Number, required: [true, "Amount is required"], min: [0.01, "Amount must be greater than 0"] },
    category: { type: String, required: [true, "Category is required"], trim: true },
    date: { type: Date, required: [true, "Date is required"], default: Date.now },
    note: { type: String, trim: true, maxlength: [200, "Note is too long"] },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Transaction", transactionSchema);
