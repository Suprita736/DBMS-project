/**
 * AUTHENTICATION ROUTER (routes/auth.js)
 * 
 * DESIGN HIGHLIGHT:
 * Handles logins for three independent roles (Student, Teacher, Admin).
 * Validates usernames and passwords directly from their respective SQL database tables.
 * Returns tailored JSON tokens/payloads so the React client can establish and persist
 * session states dynamically.
 */

const express = require('express');
const router = express.Router();
const db = require('../config/db');

// Multi-Role Login Handler
router.post('/login', async (req, res) => {
  const { username, password, role } = req.body;

  if (!username || !password || !role) {
    return res.status(400).json({ error: 'Username, password, and role are required' });
  }

  try {
    let user = null;

    if (role === 'student') {
      // Query students table for matching credentials
      const result = await db.query(
        'SELECT id, name, usn, username, department, semester FROM students WHERE username = ? AND password = ?',
        [username, password]
      );
      if (result.length > 0) {
        user = { ...result[0], role: 'student' };
      }
    } else if (role === 'teacher') {
      // Query teachers table for matching credentials
      const result = await db.query(
        'SELECT id, name, username, specialization FROM teachers WHERE username = ? AND password = ?',
        [username, password]
      );
      if (result.length > 0) {
        user = { ...result[0], role: 'teacher' };
      }
    } else if (role === 'admin') {
      // Query admin table for matching credentials
      const result = await db.query(
        'SELECT id, name, username FROM admin WHERE username = ? AND password = ?',
        [username, password]
      );
      if (result.length > 0) {
        user = { ...result[0], role: 'admin' };
      }
    } else {
      return res.status(400).json({ error: 'Invalid role selection' });
    }

    if (user) {
      console.log(`🔑 Login successful: [${role}] ${user.name} (${user.username})`);
      return res.json({ success: true, user });
    } else {
      return res.status(401).json({ success: false, error: 'Invalid username or password' });
    }
  } catch (error) {
    console.error('❌ Login API error:', error.message);
    res.status(500).json({ error: 'Internal server error during login' });
  }
});

module.exports = router;
