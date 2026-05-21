-- =========================================================================
-- DATABASE SCHEMAS & SAMPLE SELECT QUERIES (database_queries.sql)
-- EDUPORTAL - STUDENT COURSE MANAGEMENT SYSTEM
-- SUITABLE FOR 2ND YEAR ENGINEERING DATABASE LAB EXAMINATION
-- =========================================================================

-- -------------------------------------------------------------------------
-- PART 1: TABLE DDL STRUCTURE (DATA DEFINITION LANGUAGE)
-- -------------------------------------------------------------------------

-- 1. Create Admin Table
CREATE TABLE IF NOT EXISTS admin (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL
);

-- 2. Create Teachers Table
CREATE TABLE IF NOT EXISTS teachers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    specialization VARCHAR(100) NOT NULL
);

-- 3. Create Students Table
CREATE TABLE IF NOT EXISTS students (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    usn VARCHAR(20) UNIQUE NOT NULL,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    department VARCHAR(100) NOT NULL,
    semester INT NOT NULL
);

-- 4. Create Subjects Table
-- Note: 'teacher_id' is a Foreign Key. 'ON DELETE SET NULL' ensures that if a 
-- teacher is removed, the subject record remains intact but without a teacher.
CREATE TABLE IF NOT EXISTS subjects (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(20) UNIQUE NOT NULL,
    teacher_id INT,
    FOREIGN KEY (teacher_id) REFERENCES teachers(id) ON DELETE SET NULL
);

-- 5. Create Enrollments Bridge Table (Many-to-Many Relationship)
-- Note: Composite Primary Key on (student_id, subject_id).
-- 'ON DELETE CASCADE' ensures that if a student or course is deleted, 
-- their corresponding enrollment links are automatically purged.
CREATE TABLE IF NOT EXISTS enrollments (
    student_id INT,
    subject_id INT,
    enrolled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (student_id, subject_id),
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE
);


-- -------------------------------------------------------------------------
-- PART 2: INITIAL SAMPLE RECORDS (DATA MANIPULATION LANGUAGE)
-- -------------------------------------------------------------------------

-- Insert Admin
INSERT INTO admin (name, username, password) VALUES ('System Administrator', 'admin', 'admin');

-- Insert Teachers
INSERT INTO teachers (name, username, password, specialization) VALUES 
('Dr. Ramesh Kumar', 'ramesh', 'password', 'Computer Science'),
('Prof. Priya Sen', 'priya', 'password', 'Electronics & Comm'),
('Dr. Anil Mehta', 'anil', 'password', 'Information Science');

-- Insert Students
INSERT INTO students (name, usn, username, password, department, semester) VALUES 
('Aarav Sharma', '1RV22CS001', 'aarav', 'password', 'Computer Science', 4),
('Neha Patil', '1RV22CS025', 'neha', 'password', 'Computer Science', 4),
('Rohit Deshmukh', '1RV22EC012', 'rohit', 'password', 'Electronics & Comm', 6),
('Ananya Gowda', '1RV22IS004', 'ananya', 'password', 'Information Science', 4),
('Sanjay Prasad', '1RV22CS110', 'sanjay', 'password', 'Computer Science', 4);

-- Insert Subjects
INSERT INTO subjects (name, code, teacher_id) VALUES 
('Database Management Systems', '22CS41', 1),
('Computer Networks', '22CS42', 1),
('Microprocessors', '22EC61', 2),
('Web Technology', '22IS43', 3);

-- Insert Enrollments
INSERT INTO enrollments (student_id, subject_id) VALUES 
(1, 1), -- Aarav enrolled in DBMS
(1, 2), -- Aarav enrolled in Computer Networks
(2, 1), -- Neha enrolled in DBMS
(3, 3), -- Rohit enrolled in Microprocessors
(4, 4); -- Ananya enrolled in Web Tech
-- Note: Sanjay Prasad (id = 5) has NO enrollments.


-- -------------------------------------------------------------------------
-- PART 3: COMPLEX RELATIONAL QUERIES FOR DASHBOARD & VIVA PRESENTATION
-- -------------------------------------------------------------------------

-- QUERY 1: Retrieve students who have enrolled in at least one course (using INNER JOIN)
-- Useful for admin enrollment monitoring panel.
SELECT DISTINCT s.name, s.usn, s.department, s.semester,
       GROUP_CONCAT(sub.name SEPARATOR ', ') as courses_enrolled
FROM students s
INNER JOIN enrollments e ON s.id = e.student_id
INNER JOIN subjects sub ON e.subject_id = sub.id
GROUP BY s.id
ORDER BY s.name ASC;

-- QUERY 2: Retrieve students who have NOT enrolled in any course (using SUBQUERY)
-- Demonstrates subquery 'NOT IN' syntax. Essential for tracking inactive students.
SELECT name, usn, department, semester 
FROM students 
WHERE id NOT IN (SELECT DISTINCT student_id FROM enrollments)
ORDER BY name ASC;

-- QUERY 3: Calculate the total enrollments for each course (LEFT JOIN + GROUP BY)
-- This query returns all subjects, even those with zero enrollments, which is critical
-- for dashboard bar chart visualization.
SELECT s.name AS course_name, s.code AS course_code, COUNT(e.student_id) AS student_count
FROM subjects s
LEFT JOIN enrollments e ON s.id = e.subject_id
GROUP BY s.id, s.name, s.code
ORDER BY student_count DESC;

-- QUERY 4: Fetch details of subjects taught by a specific teacher and their students
-- Shows standard three-table JOIN mapping.
SELECT sub.name as course_name, sub.code as course_code, s.name as student_name, s.usn as student_usn
FROM teachers t
INNER JOIN subjects sub ON t.id = sub.teacher_id
INNER JOIN enrollments e ON sub.id = e.subject_id
INNER JOIN students s ON e.student_id = s.id
WHERE t.id = 1
ORDER BY course_name, student_name ASC;

-- QUERY 5: Relational division/analytics check: Get percentage of active students
-- Calculates the proportion of enrolled students compared to total students.
SELECT 
    (SELECT COUNT(DISTINCT student_id) FROM enrollments) AS enrolled_students_count,
    (SELECT COUNT(*) FROM students) AS total_students_count,
    ROUND(((SELECT COUNT(DISTINCT student_id) FROM enrollments) * 100.0 / (SELECT COUNT(*) FROM students)), 2) AS active_percentage;
