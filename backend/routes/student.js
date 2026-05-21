/**
 * STUDENT PANEL ROUTER (routes/student.js)
 * 
 * DESIGN HIGHLIGHT:
 * Allows students to browse courses, review enrollment state using subqueries,
 * and enroll or drop subjects in single-clicks. Prevents duplicate enrollments.
 * Includes student profile updates.
 */

const express = require('express');
const router = express.Router();
const db = require('../config/db');

// Browse Courses (displays subject name, teacher name, and if the current student is already enrolled)
router.get('/subjects', async (req, res) => {
  const { student_id } = req.query;
  
  if (!student_id) {
    return res.status(400).json({ error: 'Student ID query parameter is required' });
  }

  try {
    // Advanced DBMS subquery to check if current student is enrolled in each course
    const subjects = await db.query(`
      SELECT s.id, s.name, s.code, t.name as teacher_name, t.specialization,
             EXISTS(
               SELECT 1 FROM enrollments e 
               WHERE e.student_id = ? AND e.subject_id = s.id
             ) as is_enrolled
      FROM subjects s
      LEFT JOIN teachers t ON s.teacher_id = t.id
      ORDER BY s.name ASC
    `, [student_id]);

    // Format boolean fields for JS (SQLite returns 1/0, MySQL can return 1/0 or true/false)
    const formattedSubjects = subjects.map(sub => ({
      ...sub,
      is_enrolled: !!sub.is_enrolled
    }));

    res.json(formattedSubjects);
  } catch (error) {
    console.error('❌ Error browsing subjects:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// Get My Enrolled Courses
router.get('/my-courses/:student_id', async (req, res) => {
  const { student_id } = req.params;
  try {
    const enrolled = await db.query(`
      SELECT s.id, s.name, s.code, t.name as teacher_name
      FROM enrollments e
      INNER JOIN subjects s ON e.subject_id = s.id
      LEFT JOIN teachers t ON s.teacher_id = t.id
      WHERE e.student_id = ?
      ORDER BY s.name ASC
    `, [student_id]);

    res.json(enrolled);
  } catch (error) {
    console.error('❌ Error loading enrolled courses:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// Enroll in Course (One-Click)
router.post('/enroll', async (req, res) => {
  const { student_id, subject_id } = req.body;

  if (!student_id || !subject_id) {
    return res.status(400).json({ error: 'Student ID and Subject ID are required' });
  }

  try {
    // 1. Prevent duplicate enrollment check (Unique composite constraint fallback check)
    const check = await db.query(
      'SELECT * FROM enrollments WHERE student_id = ? AND subject_id = ?',
      [student_id, subject_id]
    );

    if (check.length > 0) {
      return res.status(400).json({ error: 'You are already enrolled in this course' });
    }

    // 2. Insert into enrollments bridge table
    await db.query(
      'INSERT INTO enrollments (student_id, subject_id) VALUES (?, ?)',
      [student_id, subject_id]
    );

    res.status(201).json({ success: true, message: 'Enrolled successfully' });
  } catch (error) {
    console.error('❌ Error enrolling course:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// Drop Course (One-Click)
router.post('/drop', async (req, res) => {
  const { student_id, subject_id } = req.body;

  if (!student_id || !subject_id) {
    return res.status(400).json({ error: 'Student ID and Subject ID are required' });
  }

  try {
    // Delete entry in enrollments bridge table
    const result = await db.query(
      'DELETE FROM enrollments WHERE student_id = ? AND subject_id = ?',
      [student_id, subject_id]
    );

    res.json({ success: true, message: 'Dropped course successfully' });
  } catch (error) {
    console.error('❌ Error dropping course:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// Edit Student Profile
router.put('/profile/:id', async (req, res) => {
  const { id } = req.params;
  const { name, username, password } = req.body;

  if (!name || !username || !password) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  try {
    // Update student credentials
    await db.query(
      'UPDATE students SET name = ?, username = ?, password = ? WHERE id = ?',
      [name, username, password, id]
    );
    res.json({ success: true, message: 'Profile updated successfully' });
  } catch (error) {
    if (error.message.includes('UNIQUE') || error.message.includes('duplicate')) {
      return res.status(400).json({ error: 'Username already in use' });
    }
    console.error('❌ Student Profile Edit Error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
