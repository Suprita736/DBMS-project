/**
 * MAIN EXPRESS API SERVER (server.js)
 * 
 * DESIGN HIGHLIGHT:
 * Boots the Node/Express backend server, registers CORS, parses incoming JSON bodies,
 * triggers database schema initializations, and mounts routers for all roles.
 */

const express = require('express');
const cors = require('cors');
require('dotenv').config();
const db = require('./config/db');

const authRouter = require('./routes/auth');
const adminRouter = require('./routes/admin');
const studentRouter = require('./routes/student');
const teacherRouter = require('./routes/teacher');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable Cross-Origin Resource Sharing (CORS) so the React app can talk to the server
app.use(cors());

// Parse incoming requests with JSON payloads
app.use(express.json());

// Log incoming API calls
app.use((req, res, next) => {
  console.log(`📡 [${new Date().toLocaleTimeString()}] ${req.method} ${req.url}`);
  next();
});

// Mount Routes
app.use('/api/auth', authRouter);
app.use('/api/admin', adminRouter);
app.use('/api/student', studentRouter);
app.use('/api/teacher', teacherRouter);

// Health check endpoint displaying connection state
app.get('/api/status', (req, res) => {
  res.json({
    status: 'online',
    isSQLite: db.getIsSQLite(),
    databaseMode: db.getIsSQLite() ? 'SQLite Fallback File' : 'Native MySQL Connection',
    timestamp: new Date()
  });
});

// Catch-All Error Handler
app.use((err, req, res, next) => {
  console.error('💥 Express Server Error:', err.stack);
  res.status(500).json({ error: 'Something went wrong on the server!' });
});

// Initialize Database first, then boot server
async function startServer() {
  try {
    await db.initDatabase();
    
    app.listen(PORT, () => {
      console.log(`🚀 ===================================================`);
      console.log(`🚀 EDUPORTAL BACKEND RUNNING ON http://localhost:${PORT}`);
      console.log(`🚀 Database Engine: ${db.getIsSQLite() ? 'SQLite File DB' : 'MySQL DB'}`);
      console.log(`🚀 ===================================================`);
    });
  } catch (error) {
    console.error('❌ Failed to start server: database initialization error.', error.message);
    process.exit(1);
  }
}

startServer();
