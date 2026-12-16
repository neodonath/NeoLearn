const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const pool = require("../config/db");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

function makeToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
  );
}

router.post("/register", async (req, res, next) => {
  try {
    const { fullName, email, password, role } = req.body;
    if (!fullName || !email || !password) {
      return res.status(400).json({ message: "Name, email and password are required." });
    }
    if (String(password).length < 8) {
      return res.status(400).json({ message: "Use a password with at least 8 characters." });
    }
    // Public registration intentionally cannot create administrator accounts.
    const safeRole = role === "teacher" ? "teacher" : "student";
    const normalizedEmail = String(email).trim().toLowerCase();
    const [existing] = await pool.execute("SELECT id FROM users WHERE email = ?", [normalizedEmail]);
    if (existing.length) return res.status(409).json({ message: "An account with that email already exists." });

    const passwordHash = await bcrypt.hash(password, 12);
    const [result] = await pool.execute(
      "INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, ?)",
      [String(fullName).trim(), normalizedEmail, passwordHash, safeRole]
    );
    const user = { id: result.insertId, fullName: String(fullName).trim(), email: normalizedEmail, role: safeRole };
    return res.status(201).json({ message: "Account created successfully.", token: makeToken(user), user });
  } catch (error) { next(error); }
});

router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: "Email and password are required." });
    const [rows] = await pool.execute(
      "SELECT id, full_name AS fullName, email, password_hash, role FROM users WHERE email = ?",
      [String(email).trim().toLowerCase()]
    );
    if (!rows.length || !(await bcrypt.compare(password, rows[0].password_hash))) {
      return res.status(401).json({ message: "Incorrect email or password." });
    }
    const { password_hash, ...user } = rows[0];
    return res.json({ message: "Signed in successfully.", token: makeToken(user), user });
  } catch (error) { next(error); }
});

router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      "SELECT id, full_name AS fullName, email, role, created_at AS createdAt FROM users WHERE id = ?",
      [req.user.id]
    );
    if (!rows.length) return res.status(404).json({ message: "Account not found." });
    res.json({ user: rows[0] });
  } catch (error) { next(error); }
});

module.exports = router;
