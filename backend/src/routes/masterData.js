const express = require('express');
const db = require('../config/db');
const { verifyToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

router.get('/subjects', verifyToken, async (req, res) => {
  const [rows] = await db.query('SELECT * FROM subjects ORDER BY code');
  res.json(rows);
});

router.post('/subjects', verifyToken, authorizeRoles('SuperAdmin', 'Admin'), async (req, res) => {
  try {
    const { code, name, theory_hours, practice_hours, credits, total_hours } = req.body;
    await db.query(
      'INSERT INTO subjects (code, name, theory_hours, practice_hours, credits, total_hours) VALUES (?, ?, ?, ?, ?, ?)',
      [code, name, theory_hours || 0, practice_hours || 0, credits || 0, total_hours || 0]
    );
    res.status(201).json({ message: 'เพิ่มรายวิชาสำเร็จ' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/subjects/:id', verifyToken, authorizeRoles('SuperAdmin', 'Admin'), async (req, res) => {
  await db.query('DELETE FROM subjects WHERE id = ?', [req.params.id]);
  res.json({ message: 'ลบรายวิชาสำเร็จ' });
});

router.get('/rooms', verifyToken, async (req, res) => {
  const [rows] = await db.query('SELECT * FROM rooms ORDER BY code');
  res.json(rows);
});

router.post('/rooms', verifyToken, authorizeRoles('SuperAdmin', 'Admin'), async (req, res) => {
  try {
    const { code, name, capacity } = req.body;
    await db.query('INSERT INTO rooms (code, name, capacity) VALUES (?, ?, ?)', [code, name, capacity || 40]);
    res.status(201).json({ message: 'เพิ่มห้องเรียนสำเร็จ' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/rooms/:id', verifyToken, authorizeRoles('SuperAdmin', 'Admin'), async (req, res) => {
  await db.query('DELETE FROM rooms WHERE id = ?', [req.params.id]);
  res.json({ message: 'ลบห้องเรียนสำเร็จ' });
});

module.exports = router;