// server.js — connects to MongoDB, then starts the app
require("dotenv").config();
const mongoose = require("mongoose");
const app = require("./app");

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is missing in your .env file");
  process.exit(1);
}

const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("Connected to MongoDB");
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  });
