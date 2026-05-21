/**
 * ADMIN PANEL ROUTER (routes/admin.js)
 * 
 * DESIGN HIGHLIGHT:
 * Contains full administrative control APIs including student management,
 * teacher management, and course management with complete SQL CRUD operations.
 * 
 * Features highly descriptive relational SQL queries with JOINS and GROUP BYs
 * to populate the main analytics dashboards with stats and charts.
 */

const express = require('express');
const router = express.Router();
const db = require('../config/db');

// ==========================================
// 1. STUDENT CRUD OPERATIONS
// ==========================================

// Get All Students
router.get('/students', async (req, res) => {
  try {
    const students = await db.query('SELECT * FROM students ORDER BY id DESC');
    res.json(students);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add New Student
router.post('/students', async (req, res) => {
  const { name, usn, username, password, department, semester } = req.body;
  if (!name || !usn || !username || !password || !department || !semester) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  try {
    const result = await db.query(
      'INSERT INTO students (name, usn, username, password, department, semester) VALUES (?, ?, ?, ?, ?, ?)',
      [name, usn, username, password, department, parseInt(semester)]
    );
    res.status(201).json({ id: result.insertId, name, usn, username, department, semester });
  } catch (error) {
    if (error.message.includes('UNIQUE') || error.message.includes('duplicate')) {
      return res.status(400).json({ error: 'USN or Username already exists' });
    }
    res.status(500).json({ error: error.message });
  }
});

// Edit Student
router.put('/students/:id', async (req, res) => {
  const { id } = req.params;
  const { name, usn, username, password, department, semester } = req.body;
  
  if (!name || !usn || !username || !password || !department || !semester) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  try {
    await db.query(
      'UPDATE students SET name = ?, usn = ?, username = ?, password = ?, department = ?, semester = ? WHERE id = ?',
      [name, usn, username, password, department, parseInt(semester), id]
    );
    res.json({ message: 'Student updated successfully' });
  } catch (error) {
    if (error.message.includes('UNIQUE') || error.message.includes('duplicate')) {
      return res.status(400).json({ error: 'USN or Username already exists' });
    }
    res.status(500).json({ error: error.message });
  }
});

// Delete Student
router.delete('/students/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await db.query('DELETE FROM students WHERE id = ?', [id]);
    res.json({ message: 'Student deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// ==========================================
// 2. TEACHER CRUD OPERATIONS
// ==========================================

// Get All Teachers
router.get('/teachers', async (req, res) => {
  try {
    const teachers = await db.query('SELECT * FROM teachers ORDER BY id DESC');
    res.json(teachers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add New Teacher
router.post('/teachers', async (req, res) => {
  const { name, username, password, specialization } = req.body;
  if (!name || !username || !password || !specialization) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  try {
    const result = await db.query(
      'INSERT INTO teachers (name, username, password, specialization) VALUES (?, ?, ?, ?)',
      [name, username, password, specialization]
    );
    res.status(201).json({ id: result.insertId, name, username, specialization });
  } catch (error) {
    if (error.message.includes('UNIQUE') || error.message.includes('duplicate')) {
      return res.status(400).json({ error: 'Username already exists' });
    }
    res.status(500).json({ error: error.message });
  }
});

// Edit Teacher
router.put('/teachers/:id', async (req, res) => {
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
    res.json({ message: 'Teacher updated successfully' });
  } catch (error) {
    if (error.message.includes('UNIQUE') || error.message.includes('duplicate')) {
      return res.status(400).json({ error: 'Username already exists' });
    }
    res.status(500).json({ error: error.message });
  }
});

// Delete Teacher
router.delete('/teachers/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await db.query('DELETE FROM teachers WHERE id = ?', [id]);
    res.json({ message: 'Teacher deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// ==========================================
// 3. SUBJECT/COURSE CRUD OPERATIONS
// ==========================================

// Get All Subjects (with assigned Teacher details using SQL JOIN)
router.get('/subjects', async (req, res) => {
  try {
    const subjects = await db.query(`
      SELECT s.id, s.name, s.code, s.teacher_id, t.name as teacher_name 
      FROM subjects s 
      LEFT JOIN teachers t ON s.teacher_id = t.id 
      ORDER BY s.id DESC
    `);
    res.json(subjects);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add New Subject
router.post('/subjects', async (req, res) => {
  const { name, code, teacher_id } = req.body;
  if (!name || !code) {
    return res.status(400).json({ error: 'Course name and code are required' });
  }
  try {
    const tId = teacher_id && teacher_id !== 'null' ? parseInt(teacher_id) : null;
    const result = await db.query(
      'INSERT INTO subjects (name, code, teacher_id) VALUES (?, ?, ?)',
      [name, code, tId]
    );
    res.status(201).json({ id: result.insertId, name, code, teacher_id: tId });
  } catch (error) {
    if (error.message.includes('UNIQUE') || error.message.includes('duplicate')) {
      return res.status(400).json({ error: 'Course code already exists' });
    }
    res.status(500).json({ error: error.message });
  }
});

// Edit Subject
router.put('/subjects/:id', async (req, res) => {
  const { id } = req.params;
  const { name, code, teacher_id } = req.body;
  if (!name || !code) {
    return res.status(400).json({ error: 'Course name and code are required' });
  }
  try {
    const tId = teacher_id && teacher_id !== 'null' ? parseInt(teacher_id) : null;
    await db.query(
      'UPDATE subjects SET name = ?, code = ?, teacher_id = ? WHERE id = ?',
      [name, code, tId, id]
    );
    res.json({ message: 'Subject updated successfully' });
  } catch (error) {
    if (error.message.includes('UNIQUE') || error.message.includes('duplicate')) {
      return res.status(400).json({ error: 'Course code already exists' });
    }
    res.status(500).json({ error: error.message });
  }
});

// Delete Subject
router.delete('/subjects/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await db.query('DELETE FROM subjects WHERE id = ?', [id]);
    res.json({ message: 'Subject deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// ==========================================
// 4. ENROLLMENT MONITORING & JOIN QUERIES
// ==========================================

// Display status: Enrolled vs Unenrolled Lists with details
router.get('/monitoring', async (req, res) => {
  try {
    // A. Query students who have enrolled in at least one course (using INNER JOIN)
    const enrolledStudents = await db.query(`
      SELECT DISTINCT s.id, s.name, s.usn, s.department, s.semester,
             GROUP_CONCAT(sub.name SEPARATOR ', ') as courses_enrolled
      FROM students s
      INNER JOIN enrollments e ON s.id = e.student_id
      INNER JOIN subjects sub ON e.subject_id = sub.id
      GROUP BY s.id
      ORDER BY s.name ASC
    `);

    // B. Query students who have NOT enrolled in any course (using SUBQUERY)
    // Classic DBMS Mini Project requirement
    const nonEnrolledStudents = await db.query(`
      SELECT id, name, usn, department, semester 
      FROM students 
      WHERE id NOT IN (SELECT DISTINCT student_id FROM enrollments)
      ORDER BY name ASC
    `);

    res.json({
      enrolled: enrolledStudents,
      nonEnrolled: nonEnrolledStudents
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// ==========================================
// 5. ANALYSIS DASHBOARD METRICS & CHARTS
// ==========================================

router.get('/dashboard-analytics', async (req, res) => {
  try {
    // A. General Counts (Scalar Aggregates)
    const totalStudentsResult = await db.query('SELECT COUNT(*) AS count FROM students');
    const totalTeachersResult = await db.query('SELECT COUNT(*) AS count FROM teachers');
    const totalCoursesResult = await db.query('SELECT COUNT(*) AS count FROM subjects');
    const totalEnrollmentsResult = await db.query('SELECT COUNT(*) AS count FROM enrollments');

    const totalStudents = totalStudentsResult[0].count;
    const totalTeachers = totalTeachersResult[0].count;
    const totalCourses = totalCoursesResult[0].count;
    const totalEnrollments = totalEnrollmentsResult[0].count;

    // B. Pie Chart Stats: Enrolled vs Non-Enrolled Student Counts
    // Calculates unique student count from enrollments
    const enrolledStudentsCountResult = await db.query('SELECT COUNT(DISTINCT student_id) AS count FROM enrollments');
    const enrolledCount = enrolledStudentsCountResult[0].count;
    const nonEnrolledCount = totalStudents - enrolledCount;

    // C. Bar Chart Stats: Total Enrollments per Course (LEFT JOIN with GROUP BY)
    // Critical for plotting courses by enrollment count
    const enrollmentsPerCourse = await db.query(`
      SELECT s.name as course_name, s.code as course_code, COUNT(e.student_id) as student_count
      FROM subjects s
      LEFT JOIN enrollments e ON s.id = e.subject_id
      GROUP BY s.id, s.name, s.code
      ORDER BY student_count DESC
    `);

    res.json({
      stats: {
        totalStudents,
        totalTeachers,
        totalCourses,
        totalEnrollments,
        enrolledCount,
        nonEnrolledCount
      },
      charts: {
        enrollmentSplit: [
          { name: 'Enrolled Students', value: enrolledCount },
          { name: 'Non-Enrolled Students', value: nonEnrolledCount }
        ],
        courseDistribution: enrollmentsPerCourse
      }
    });
  } catch (error) {
    console.error('❌ Error fetching analytics:', error.message);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
