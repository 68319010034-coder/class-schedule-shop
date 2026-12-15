const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'sawangdandin_secret_key_2026';

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: 'กรุณากรอกชื่อผู้ใช้งาน/รหัสนักศึกษา และรหัสผ่าน' });
    }

    const cleanUsername = String(username).trim();

    // ค้นหาผู้ใช้จาก username (รองรับทั้ง admin, ครู และรหัสนักศึกษา)
    const [rows] = await db.query('SELECT * FROM users WHERE username = ? LIMIT 1', [cleanUsername]);

    if (rows.length === 0) {
      return res.status(401).json({ message: 'ไม่พบชื่อผู้ใช้งานหรือรหัสนักศึกษานี้ในระบบ' });
    }

    const user = rows[0];

    // ตรวจสอบรหัสผ่าน (รองรับทั้งแบบ bcrypt hash และข้อความธรรมดา)
    let isMatch = false;
    if (user.password && user.password.startsWith('$2')) {
      isMatch = await bcrypt.compare(password, user.password);
    } else {
      isMatch = password === user.password;
    }

    if (!isMatch) {
      return res.status(401).json({ message: 'รหัสผ่านไม่ถูกต้อง' });
    }

    // สร้าง Token สำหรับยืนยันตัวตน
    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.json({
      message: 'เข้าสู่ระบบสำเร็จ',
      token,
      user: {
        id: user.id,
        username: user.username,
        full_name: user.full_name,
        role: user.role,
        student_group: user.student_group || null,
      },
    });
  } catch (err) {
    console.error('Login Error:', err);
    res.status(500).json({ message: 'เกิดข้อผิดพลาดที่เซิร์ฟเวอร์ กรุณาลองใหม่อีกครั้ง' });
  }
});

module.exports = router;
