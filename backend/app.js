// app.js — builds the Express app (no database connection here)
const express = require("express");
const cors = require("cors");
const authRoutes = require("./routes/authRoutes");
const transactionRoutes = require("./routes/transactionRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "Expense Tracker API is running" });
});

app.use("/api/auth", authRoutes);                  // register, login, me
app.use("/api/transactions", transactionRoutes);   // protected: needs login

module.exports = app;
