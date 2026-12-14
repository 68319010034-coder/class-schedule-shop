const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../config/db');
const { verifyToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// ดึงรายชื่อผู้ใช้ (Admin ดูได้ทั้งหมดยกเว้น SuperAdmin, SuperAdmin ดูได้ทั้งหมด)
router.get('/', verifyToken, authorizeRoles('SuperAdmin', 'Admin'), async (req, res) => {
  try {
    let query = 'SELECT id, username, full_name, role, student_group, created_at FROM users';
    if (req.user.role === 'Admin') {
      query += " WHERE role != 'SuperAdmin'";
    }
    const [rows] = await db.query(query);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ดึงรายชื่อผู้สอน (staff) สำหรับเลือกในตารางสอน
router.get('/teachers', verifyToken, async (req, res) => {
  try {
    const [rows] = await db.query("SELECT id, full_name FROM users WHERE role = 'staff'");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// สร้างผู้ใช้ใหม่
router.post('/', verifyToken, authorizeRoles('SuperAdmin', 'Admin'), async (req, res) => {
  try {
    const { username, password, full_name, role, student_group } = req.body;
    if (req.user.role === 'Admin' && (role === 'SuperAdmin' || role === 'Admin')) {
      return res.status(403).json({ message: 'Admin สามารถสร้างได้เฉพาะบัญชี staff และ customer เท่านั้น' });
    }
    const hashed = await bcrypt.hash(password || '123456', 10);
    await db.query(
      'INSERT INTO users (username, password, full_name, role, student_group) VALUES (?, ?, ?, ?, ?)',
      [username, hashed, full_name, role, student_group || null]
    );
    res.status(201).json({ message: 'เพิ่มผู้ใช้งานสำเร็จ' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', verifyToken, authorizeRoles('SuperAdmin', 'Admin'), async (req, res) => {
  try {
    await db.query('DELETE FROM users WHERE id = ?', [req.params.id]);
    res.json({ message: 'ลบผู้ใช้งานสำเร็จ' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
