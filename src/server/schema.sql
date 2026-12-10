-- =============================================
-- SPORTS EQUIPMENT SYSTEM — DATABASE SCHEMA
-- =============================================

-- Create Database (run this separately if needed)
-- CREATE DATABASE sports_db;

-- Equipment Table — Stores all sports items
CREATE TABLE IF NOT EXISTS equipment (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  category VARCHAR(50) NOT NULL,
  total_qty INTEGER NOT NULL DEFAULT 0,
  available_qty INTEGER NOT NULL DEFAULT 0
);

-- Borrow Records Table — Stores all borrow transactions
CREATE TABLE IF NOT EXISTS borrow_records (
  id SERIAL PRIMARY KEY,
  item_id INTEGER REFERENCES equipment(id) ON DELETE CASCADE,
  item_name VARCHAR(100) NOT NULL,
  borrower_name VARCHAR(100) NOT NULL,
  year_section VARCHAR(50) NOT NULL,
  student_id VARCHAR(20) NOT NULL,
  college_program VARCHAR(100) NOT NULL,
  contact_number VARCHAR(20),
  purpose TEXT,
  borrow_date VARCHAR(20) NOT NULL,
  due_date VARCHAR(20) NOT NULL,
  return_date VARCHAR(20),
  status VARCHAR(20) NOT NULL DEFAULT 'Borrowed'
);

-- =============================================
-- SAMPLE DATA — Optional
-- =============================================

INSERT INTO equipment (name, category, total_qty, available_qty) VALUES
('Basketball', 'Ball Sports', 20, 20),
('Volleyball', 'Ball Sports', 15, 15),
('Football', 'Ball Sports', 12, 12),
('Badminton Racket', 'Racket Sports', 25, 25),
('Badminton Shuttlecock', 'Racket Sports', 50, 50),
('Table Tennis Racket', 'Racket Sports', 18, 18),
('Tennis Ball', 'Racket Sports', 30, 30),
('Stopwatch', 'Accessories', 10, 10),
('Whistle', 'Accessories', 15, 15),
('First Aid Kit', 'Safety', 5, 5);
