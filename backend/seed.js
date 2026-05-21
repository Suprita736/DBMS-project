/**
 * DATABASE SEEDER SCRIPT (seed.js)
 * 
 * DESIGN HIGHLIGHT:
 * Instantly populates the MySQL or SQLite database with clean, rich sample records
 * including 1 Admin, 4 Teachers, 10 Students, 7 Subjects, and multiple Course Enrollments.
 * 
 * Provides an outstanding out-of-the-box demonstration dataset with dynamic analytics:
 * - Aarav, Neha, Rohit, Vikram, and Riya have course enrollments.
 * - Sanjay and Tanvi have ZERO course enrollments (perfectly shows Non-Enrolled student tracking!).
 */

const db = require('./config/db');

async function seed() {
  console.log('🌱 Starting Database Seeding Process...');

  try {
    // 1. Initialize DB Connection
    await db.initDatabase();

    // 2. Clear pre-existing data (Ordering prevents foreign key violations)
    console.log('🧹 Purging old records...');
    await db.query('DELETE FROM enrollments');
    await db.query('DELETE FROM subjects');
    await db.query('DELETE FROM students');
    await db.query('DELETE FROM teachers');
    await db.query('DELETE FROM admin');

    console.log('✅ Previous tables cleared.');

    // 3. Seed Admin credentials
    console.log('👤 Inserting Admin user...');
    await db.query(
      'INSERT INTO admin (name, username, password) VALUES (?, ?, ?)',
      ['System Administrator', 'admin', 'admin']
    );

    // 4. Seed Teacher profiles
    console.log('👨‍🏫 Inserting Teachers...');
    const t1 = await db.query(
      'INSERT INTO teachers (name, username, password, specialization) VALUES (?, ?, ?, ?)',
      ['Dr. Ramesh Kumar', 'ramesh', 'password', 'Computer Science']
    );
    const t2 = await db.query(
      'INSERT INTO teachers (name, username, password, specialization) VALUES (?, ?, ?, ?)',
      ['Prof. Priya Sen', 'priya', 'password', 'Electronics & Comm']
    );
    const t3 = await db.query(
      'INSERT INTO teachers (name, username, password, specialization) VALUES (?, ?, ?, ?)',
      ['Dr. Anil Mehta', 'anil', 'password', 'Information Science']
    );
    const t4 = await db.query(
      'INSERT INTO teachers (name, username, password, specialization) VALUES (?, ?, ?, ?)',
      ['Prof. Sneha Rao', 'sneha', 'password', 'Data Science']
    );

    // Capture teacher insertion primary key IDs
    const rameshId = t1.insertId;
    const priyaId = t2.insertId;
    const anilId = t3.insertId;
    const snehaId = t4.insertId;

    // 5. Seed Student profiles
    console.log('👨‍🎓 Inserting Students...');
    const studentsList = [
      ['Aarav Sharma', '1RV22CS001', 'aarav', 'password', 'Computer Science', 4],
      ['Neha Patil', '1RV22CS025', 'neha', 'password', 'Computer Science', 4],
      ['Rohit Deshmukh', '1RV22EC012', 'rohit', 'password', 'Electronics & Comm', 6],
      ['Ananya Gowda', '1RV22IS004', 'ananya', 'password', 'Information Science', 4],
      ['Vikram Singh', '1RV22CS089', 'vikram', 'password', 'Computer Science', 4],
      ['Riya Joshi', '1RV22EC056', 'riya', 'password', 'Electronics & Comm', 6],
      ['Karan Malhotra', '1RV22IS092', 'karan', 'password', 'Information Science', 4],
      ['Aditi Nair', '1RV22DS015', 'aditi', 'password', 'Data Science', 4],
      // Sanjay and Tanvi will have 0 enrollments on startup
      ['Sanjay Prasad', '1RV22CS110', 'sanjay', 'password', 'Computer Science', 4],
      ['Tanvi Kulkarni', '1RV22EC088', 'tanvi', 'password', 'Electronics & Comm', 6]
    ];

    const studentIds = [];
    for (let s of studentsList) {
      const result = await db.query(
        'INSERT INTO students (name, usn, username, password, department, semester) VALUES (?, ?, ?, ?, ?, ?)',
        [s[0], s[1], s[2], s[3], s[4], s[5]]
      );
      studentIds.push({ name: s[0], id: result.insertId });
    }

    // Map helper to find student ID by name
    const getStudentId = (name) => studentIds.find(s => s.name === name).id;

    // 6. Seed Subjects/Courses (Assigned to Teachers)
    console.log('📚 Inserting Course Subjects...');
    const subjectsList = [
      ['Database Management Systems', '22CS41', rameshId],
      ['Computer Networks', '22CS42', rameshId],
      ['Microprocessors', '22EC61', priyaId],
      ['Web Technology', '22IS43', anilId],
      ['Data Warehousing', '22DS44', snehaId],
      ['Software Engineering', '22CS45', rameshId],
      ['Digital Signal Processing', '22EC62', priyaId]
    ];

    const subjectIds = [];
    for (let c of subjectsList) {
      const result = await db.query(
        'INSERT INTO subjects (name, code, teacher_id) VALUES (?, ?, ?)',
        [c[0], c[1], c[2]]
      );
      subjectIds.push({ name: c[0], id: result.insertId });
    }

    const getSubjectId = (name) => subjectIds.find(c => c.name === name).id;

    // 7. Seed Student Enrollments
    console.log('📝 Creating Student Course Enrollments...');
    
    // Aarav Sharma (CS) enrollments
    await db.query('INSERT INTO enrollments (student_id, subject_id) VALUES (?, ?)', [getStudentId('Aarav Sharma'), getSubjectId('Database Management Systems')]);
    await db.query('INSERT INTO enrollments (student_id, subject_id) VALUES (?, ?)', [getStudentId('Aarav Sharma'), getSubjectId('Computer Networks')]);
    await db.query('INSERT INTO enrollments (student_id, subject_id) VALUES (?, ?)', [getStudentId('Aarav Sharma'), getSubjectId('Web Technology')]);

    // Neha Patil (CS) enrollments
    await db.query('INSERT INTO enrollments (student_id, subject_id) VALUES (?, ?)', [getStudentId('Neha Patil'), getSubjectId('Database Management Systems')]);
    await db.query('INSERT INTO enrollments (student_id, subject_id) VALUES (?, ?)', [getStudentId('Neha Patil'), getSubjectId('Web Technology')]);

    // Rohit Deshmukh (EC) enrollments
    await db.query('INSERT INTO enrollments (student_id, subject_id) VALUES (?, ?)', [getStudentId('Rohit Deshmukh'), getSubjectId('Microprocessors')]);
    await db.query('INSERT INTO enrollments (student_id, subject_id) VALUES (?, ?)', [getStudentId('Rohit Deshmukh'), getSubjectId('Digital Signal Processing')]);

    // Ananya Gowda (IS) enrollments
    await db.query('INSERT INTO enrollments (student_id, subject_id) VALUES (?, ?)', [getStudentId('Ananya Gowda'), getSubjectId('Web Technology')]);

    // Vikram Singh (CS) enrollments
    await db.query('INSERT INTO enrollments (student_id, subject_id) VALUES (?, ?)', [getStudentId('Vikram Singh'), getSubjectId('Database Management Systems')]);
    await db.query('INSERT INTO enrollments (student_id, subject_id) VALUES (?, ?)', [getStudentId('Vikram Singh'), getSubjectId('Computer Networks')]);
    await db.query('INSERT INTO enrollments (student_id, subject_id) VALUES (?, ?)', [getStudentId('Vikram Singh'), getSubjectId('Software Engineering')]);

    // Riya Joshi (EC) enrollments
    await db.query('INSERT INTO enrollments (student_id, subject_id) VALUES (?, ?)', [getStudentId('Riya Joshi'), getSubjectId('Microprocessors')]);

    // Karan Malhotra (IS) enrollments
    await db.query('INSERT INTO enrollments (student_id, subject_id) VALUES (?, ?)', [getStudentId('Karan Malhotra'), getSubjectId('Web Technology')]);

    // Aditi Nair (DS) enrollments
    await db.query('INSERT INTO enrollments (student_id, subject_id) VALUES (?, ?)', [getStudentId('Aditi Nair'), getSubjectId('Data Warehousing')]);

    console.log('🚀 ==========================================');
    console.log('🚀 DATABASE SEEDING COMPLETED SUCCESSFULLY!');
    console.log('🚀 Default Accounts:');
    console.log('   - Admin: username: admin / password: admin');
    console.log('   - Teacher: username: ramesh / password: password');
    console.log('   - Student: username: aarav / password: password');
    console.log('🚀 ==========================================');

    process.exit(0);
  } catch (error) {
    console.error('💥 Database seeding failed:', error.message);
    process.exit(1);
  }
}

seed();
