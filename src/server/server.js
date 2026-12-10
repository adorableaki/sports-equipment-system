const express = require('express');
const cors = require('cors');
require('dotenv').config();
const pool = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3001;

// --- EQUIPMENT ROUTES ---

// Get all equipment
app.get('/api/equipment', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM equipment ORDER BY id');
    res.json(result.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

// Add new equipment
// Create borrow record — UPDATED ✅
app.post('/api/records', async (req, res) => {
  try {
    const { 
      item_id, item_name, borrower_name, year_section, student_id, 
      college_program, contact_number, purpose, borrow_date, due_date
    } = req.body;
    
    const result = await pool.query(
      `INSERT INTO borrow_records 
      (item_id, item_name, borrower_name, year_section, student_id, 
       college_program, contact_number, purpose, borrow_date, due_date, status) 
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'Borrowed') RETURNING *`,
      [item_id, item_name, borrower_name, year_section, student_id, 
       college_program, contact_number, purpose, borrow_date, due_date]
    );
    
    await pool.query(
      'UPDATE equipment SET available_qty = available_qty - 1 WHERE id = $1',
      [item_id]
    );
    
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update equipment
app.put('/api/equipment/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, category, total_qty, available_qty } = req.body;
    const result = await pool.query(
      'UPDATE equipment SET name=$1, category=$2, total_qty=$3, available_qty=$4 WHERE id=$5 RETURNING *',
      [name, category, total_qty, available_qty, id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete equipment
app.delete('/api/equipment/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM equipment WHERE id = $1', [id]);
    res.json({ message: 'Item deleted' });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

// --- BORROW RECORDS ROUTES ---

// Get all records
app.get('/api/records', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM borrow_records ORDER BY id DESC');
    res.json(result.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create borrow record — UPDATED ✅
app.post('/api/records', async (req, res) => {
  try {
    const { 
      item_id, item_name, borrower_name, 
      year_section, student_id, college_program,
      borrow_date, due_date 
    } = req.body;
    
    const result = await pool.query(
      `INSERT INTO borrow_records 
      (item_id, item_name, borrower_name, year_section, student_id, college_program, borrow_date, due_date, status) 
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'Borrowed') RETURNING *`,
      [item_id, item_name, borrower_name, year_section, student_id, college_program, borrow_date, due_date]
    );
    
    // Decrease available quantity
    await pool.query(
      'UPDATE equipment SET available_qty = available_qty - 1 WHERE id = $1',
      [item_id]
    );
    
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

// Return item
app.put('/api/records/:id/return', async (req, res) => {
  try {
    const { id } = req.params;
    const return_date = new Date().toLocaleDateString();
    
    // Get the record first
    const recordResult = await pool.query('SELECT * FROM borrow_records WHERE id = $1', [id]);
    const record = recordResult.rows[0];
    
    if (!record) return res.status(404).json({ error: 'Record not found' });
    
    // Update record status
    await pool.query(
      'UPDATE borrow_records SET status = $1, return_date = $2 WHERE id = $3',
      ['Returned', return_date, id]
    );
    
    // Increase available quantity
    await pool.query(
      'UPDATE equipment SET available_qty = available_qty + 1 WHERE id = $1',
      [record.item_id]
    );
    
    res.json({ message: 'Item returned successfully' });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
