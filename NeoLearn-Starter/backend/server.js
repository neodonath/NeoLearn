require("dotenv").config();
const path = require("path");
const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const pool = require("./config/db");
const authRoutes = require("./routes/auth");
const courseRoutes = require("./routes/courses");

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: process.env.FRONTEND_URL || true }));
app.use(express.json({ limit: "1mb" }));
app.use("/api/auth", rateLimit({ windowMs: 15 * 60 * 1000, limit: 30 }));
app.use(express.static(path.join(__dirname, "../frontend")));

app.get("/api/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok", database: "connected", app: "NeoLearn" });
  } catch {
    res.status(503).json({ status: "error", database: "disconnected", message: "Check your MySQL configuration." });
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/courses", courseRoutes);

app.get("*", (req, res) => res.sendFile(path.join(__dirname, "../frontend/index.html")));

app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ message: "Something went wrong on the server." });
});

app.listen(PORT, () => console.log(`NeoLearn running on port ${PORT}`));
