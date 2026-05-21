/**
 * TEACHER PANEL ROUTER (routes/teacher.js)
 * 
 * DESIGN HIGHLIGHT:
 * Allows teachers to track their assigned courses, view students enrolled in their courses,
 * see students who have not enrolled anywhere, and update profile settings.
 */

const express = require('express');
const router = express.Router();
const db = require('../config/db');

// Get Courses Taught by this Teacher
router.get('/subjects/:teacher_id', async (req, res) => {
  const { teacher_id } = req.params;
  try {
    const subjects = await db.query(
      'SELECT id, name, code FROM subjects WHERE teacher_id = ? ORDER BY name ASC',
      [teacher_id]
    );
    res.json(subjects);
  } catch (error) {
    console.error('❌ Error getting teacher subjects:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// Create Course Taught by this Teacher (Direct Course Addition)
router.post('/subjects', async (req, res) => {
  const { name, code, teacher_id } = req.body;
  if (!name || !code || !teacher_id) {
    return res.status(400).json({ error: 'Course name, code, and teacher ID are required' });
  }
  try {
    const result = await db.query(
      'INSERT INTO subjects (name, code, teacher_id) VALUES (?, ?, ?)',
      [name, code, parseInt(teacher_id)]
    );
    res.status(201).json({ id: result.insertId, name, code, teacher_id });
  } catch (error) {
    if (error.message.includes('UNIQUE') || error.message.includes('duplicate')) {
      return res.status(400).json({ error: 'Course code already exists' });
    }
    console.error('❌ Error creating teacher course:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// Delete Course Taught by this Teacher
router.delete('/subjects/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await db.query('DELETE FROM subjects WHERE id = ?', [id]);
    res.json({ message: 'Subject deleted successfully' });
  } catch (error) {
    console.error('❌ Error deleting teacher course:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// View Students Details (Roster of students enrolled in this teacher's subjects, and students enrolled nowhere)
router.get('/students-monitoring/:teacher_id', async (req, res) => {
  const { teacher_id } = req.params;
  try {
    // A. Query students registered in at least one course taught by this teacher (using JOIN)
    const enrolledInMyCourses = await db.query(`
      SELECT DISTINCT s.id, s.name, s.usn, s.department, s.semester, sub.name as course_name, sub.code as course_code
      FROM students s
      INNER JOIN enrollments e ON s.id = e.student_id
      INNER JOIN subjects sub ON e.subject_id = sub.id
      WHERE sub.teacher_id = ?
      ORDER BY s.name ASC
    `, [teacher_id]);

    // B. Query students who are not enrolled in *any* course whatsoever (using SUBQUERY)
    const notEnrolledAnywhere = await db.query(`
      SELECT id, name, usn, department, semester 
      FROM students 
      WHERE id NOT IN (SELECT DISTINCT student_id FROM enrollments)
      ORDER BY name ASC
    `);

    res.json({
      myStudents: enrolledInMyCourses,
      notEnrolled: notEnrolledAnywhere
    });
  } catch (error) {
    console.error('❌ Error monitoring students:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// Update Teacher Profile
router.put('/profile/:id', async (req, res) => {
  const { id } = req.params;
  const { name, username, password, specialization } = req.body;

  if (!name || !username || !password || !specialization) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  try {
    await db.query(
      'UPDATE teachers SET name = ?, username = ?, password = ?, specialization = ? WHERE id = ?',
      [name, username, password, specialization, id]
    );
    res.json({ success: true, message: 'Profile updated successfully' });
  } catch (error) {
    if (error.message.includes('UNIQUE') || error.message.includes('duplicate')) {
      return res.status(400).json({ error: 'Username already in use' });
    }
    console.error('❌ Teacher Profile Edit Error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
