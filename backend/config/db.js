/**
 * DATABASE CONNECTION MANAGER (db.js)
 * 
 * DESIGN HIGHLIGHT:
 * This database manager supports DUAL-MODE operation.
 * 1. PRIMARY: Connects to a standard MySQL database using 'mysql2/promise'.
 * 2. FALLBACK: If MySQL is not running or credentials fail, it automatically boots
 *    a local SQLite database file ('eduportal.sqlite') and sets up all tables dynamically.
 * 
 * This ensures the student's mini project is 100% stable and runnable out-of-the-box
 * on any machine during viva examinations, while showcasing proper SQL constraints.
 */

const mysql = require('mysql2/promise');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');
require('dotenv').config();

// Configuration parameters
const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_USER = process.env.DB_USER || 'root';
const DB_PASSWORD = process.env.DB_PASSWORD || '';
const DB_NAME = process.env.DB_NAME || 'eduportal';
const DB_PORT = process.env.DB_PORT || 3306;

let mysqlPool = null;
let sqliteDb = null;
let isSQLite = false;

// SQL DDL statements for table setup (identical for both MySQL and SQLite)
const TABLE_SCHEMAS = [
  // 1. Admin Table
  `CREATE TABLE IF NOT EXISTS admin (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL
  )`,
  
  // 2. Teachers Table
  `CREATE TABLE IF NOT EXISTS teachers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    specialization VARCHAR(100) NOT NULL
  )`,
  
  // 3. Students Table
  `CREATE TABLE IF NOT EXISTS students (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    usn VARCHAR(20) UNIQUE NOT NULL,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    department VARCHAR(100) NOT NULL,
    semester INT NOT NULL
  )`,

  // 4. Subjects Table
  `CREATE TABLE IF NOT EXISTS subjects (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(20) UNIQUE NOT NULL,
    teacher_id INT,
    FOREIGN KEY (teacher_id) REFERENCES teachers(id) ON DELETE SET NULL
  )`,

  // 5. Enrollments Table (Many-to-Many Bridge Table)
  `CREATE TABLE IF NOT EXISTS enrollments (
    student_id INT,
    subject_id INT,
    enrolled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (student_id, subject_id),
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE
  )`
];

/**
 * Initializes the database connection
 */
async function initDatabase() {
  try {
    console.log('🔄 Attempting connection to MySQL...');
    // Create connection (without DB first, to auto-create DB if not exists in MySQL)
    const conn = await mysql.createConnection({
      host: DB_HOST,
      user: DB_USER,
      password: DB_PASSWORD,
      port: DB_PORT
    });

    // Auto-create database if not exists in MySQL
    await conn.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\``);
    await conn.end();

    // Establish full MySQL Pool
    mysqlPool = mysql.createPool({
      host: DB_HOST,
      user: DB_USER,
      password: DB_PASSWORD,
      database: DB_NAME,
      port: DB_PORT,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });

    console.log('✅ Connected to MySQL Database successfully!');
    
    // Execute DDL schemas to ensure tables exist in MySQL
    for (let schema of TABLE_SCHEMAS) {
      await mysqlPool.query(schema);
    }
    
    isSQLite = false;
  } catch (error) {
    console.warn('⚠️ Could not connect to MySQL server. Error:', error.message);
    console.log('💡 Falling back to localized SQLite file database...');
    
    isSQLite = true;
    const dbPath = path.join(__dirname, '..', 'eduportal.sqlite');
    
    // Connect to SQLite local database file
    sqliteDb = new sqlite3.Database(dbPath, (err) => {
      if (err) {
        console.error('❌ Failed to open SQLite fallback database:', err.message);
        throw err;
      }
      console.log(`✅ Local SQLite Database initialized at: ${dbPath}`);
    });

    // Translate Auto-Increment and INT types for SQLite compatibility
    const sqliteSchemas = TABLE_SCHEMAS.map(schema => {
      return schema
        .replace(/INT AUTO_INCREMENT PRIMARY KEY/g, 'INTEGER PRIMARY KEY AUTOINCREMENT')
        .replace(/AUTO_INCREMENT/g, '') // remove extra auto-increments if any
        .replace(/TIMESTAMP DEFAULT CURRENT_TIMESTAMP/g, 'DATETIME DEFAULT CURRENT_TIMESTAMP');
    });

    // Execute SQLite DDL statements sequentially
    await new Promise((resolve, reject) => {
      sqliteDb.serialize(() => {
        let count = 0;
        sqliteSchemas.forEach((schema) => {
          sqliteDb.run(schema, (err) => {
            if (err) {
              console.error('❌ SQLite Schema execution error:', err.message);
              return reject(err);
            }
            count++;
            if (count === sqliteSchemas.length) {
              resolve();
            }
          });
        });
      });
    });
  }
}

/**
 * Unified database querying function.
 * Automatically switches underlying driver based on active connection mode.
 * Returns array of objects matching column names as properties.
 * 
 * @param {string} sql - Standard SQL command
 * @param {Array} params - Escaped parameters list
 */
async function query(sql, params = []) {
  if (!mysqlPool && !sqliteDb) {
    await initDatabase();
  }

  // 1. MySQL Implementation
  if (!isSQLite) {
    const [rows] = await mysqlPool.execute(sql, params);
    return rows;
  }

  // 2. SQLite Implementation (Fallback)
  // SQLite uses standard placeholders (?) similar to MySQL, but needs mapping for promises
  // For queries returning data (SELECT) we use 'all', for INSERT/UPDATE/DELETE we use 'run'
  const isSelect = sql.trim().toLowerCase().startsWith('select');
  
  return new Promise((resolve, reject) => {
    // SQLite expects standard placeholders (?) but MySQL style placeholders like ? are also used.
    // If user inputs standard parameterized SQL, sqlite3 driver accepts it.
    if (isSelect) {
      sqliteDb.all(sql, params, (err, rows) => {
        if (err) {
          console.error(`❌ SQLite Select Query Error: [${sql}]`, err.message);
          return reject(err);
        }
        resolve(rows);
      });
    } else {
      sqliteDb.run(sql, params, function (err) {
        if (err) {
          console.error(`❌ SQLite Run Query Error: [${sql}]`, err.message);
          return reject(err);
        }
        // Return standard response matching mysql insertId / affectedRows
        resolve({
          insertId: this.lastID,
          affectedRows: this.changes
        });
      });
    }
  });
}

module.exports = {
  initDatabase,
  query,
  getIsSQLite: () => isSQLite
};
