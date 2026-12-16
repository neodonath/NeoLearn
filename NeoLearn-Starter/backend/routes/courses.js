const express = require("express");
const pool = require("../config/db");
const { requireAuth, requireRole } = require("../middleware/auth");

const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const [courses] = await pool.execute(
      `SELECT c.id, c.title, c.description, c.category, c.level, c.created_at AS createdAt,
              u.full_name AS teacherName
       FROM courses c JOIN users u ON u.id = c.teacher_id
       WHERE c.status = 'published' ORDER BY c.created_at DESC`
    );
    res.json({ courses });
  } catch (error) { next(error); }
});

router.post("/", requireAuth, requireRole("teacher", "admin"), async (req, res, next) => {
  try {
    const { title, description, category, level } = req.body;
    if (!title || !String(title).trim()) return res.status(400).json({ message: "Course title is required." });
    const [result] = await pool.execute(
      "INSERT INTO courses (teacher_id, title, description, category, level, status) VALUES (?, ?, ?, ?, ?, 'published')",
      [req.user.id, String(title).trim(), description || "", category || "General", level || "beginner"]
    );
    res.status(201).json({ message: "Course published.", courseId: result.insertId });
  } catch (error) { next(error); }
});

module.exports = router;
