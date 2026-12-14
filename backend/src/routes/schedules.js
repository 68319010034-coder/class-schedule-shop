const express = require('express');
const db = require('../config/db');
const { verifyToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

router.get('/', verifyToken, async (req, res) => {
  try {
    let sql =
      'SELECT s.*, sub.code AS subject_code, sub.name AS subject_name, ' +
      'sub.theory_hours, sub.practice_hours, sub.credits, sub.total_hours, ' +
      'u.full_name AS teacher_name, COALESCE(u.short_name, u.full_name) AS teacher_short, ' +
      'r.code AS room_code, r.name AS room_name ' +
      'FROM schedules s ' +
      'JOIN subjects sub ON s.subject_id = sub.id ' +
      'JOIN users u ON s.teacher_id = u.id ' +
      'JOIN rooms r ON s.room_id = r.id ';
    const params = [];

    if (req.user.role === 'staff') {
      sql += ' WHERE s.teacher_id = ?';
      params.push(req.user.id);
    } else if (req.user.role === 'customer' && req.user.student_group) {
      sql += ' WHERE s.student_group = ?';
      params.push(req.user.student_group);
    }

    sql += " ORDER BY FIELD(s.day_of_week, 'Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'), s.start_time";
    const [rows] = await db.query(sql, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', verifyToken, authorizeRoles('SuperAdmin', 'Admin'), async (req, res) => {
  try {
    const { subject_id, teacher_id, room_id, student_group, day_of_week, start_time, end_time } = req.body;

    if (start_time >= end_time) {
      return res.status(400).json({ message: 'เวลาเริ่มต้นต้องน้อยกว่าเวลาสิ้นสุด' });
    }

    const conflictQuery =
      'SELECT s.*, sub.name AS subject_name, u.full_name AS teacher_name, r.code AS room_code ' +
      'FROM schedules s ' +
      'JOIN subjects sub ON s.subject_id = sub.id ' +
      'JOIN users u ON s.teacher_id = u.id ' +
      'JOIN rooms r ON s.room_id = r.id ' +
      'WHERE s.day_of_week = ? ' +
      'AND (s.start_time < ? AND s.end_time > ?) ' +
      'AND (s.room_id = ? OR s.teacher_id = ? OR s.student_group = ?)';

    const [conflicts] = await db.query(conflictQuery, [
      day_of_week, end_time, start_time, room_id, teacher_id, student_group
    ]);

    if (conflicts.length > 0) {
      const c = conflicts[0];
      let reason = 'เวลาซ้อนทับกัน: ';
      if (c.room_id == room_id) reason += 'ห้อง ' + c.room_code + ' ถูกใช้งานอยู่ (' + c.subject_name + ') ';
      if (c.teacher_id == teacher_id) reason += 'ผู้สอน ' + c.teacher_name + ' ติดสอนวิชาอื่นอยู่ ';
      if (c.student_group === student_group) reason += 'กลุ่มเรียน ' + c.student_group + ' มีเรียนวิชาอื่นอยู่ ';
      return res.status(409).json({ message: reason });
    }

    await db.query(
      'INSERT INTO schedules (subject_id, teacher_id, room_id, student_group, day_of_week, start_time, end_time) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [subject_id, teacher_id, room_id, student_group, day_of_week, start_time, end_time]
    );
    res.status(201).json({ message: 'บันทึกตารางเรียน-สอนสำเร็จ' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id', verifyToken, authorizeRoles('SuperAdmin', 'Admin'), async (req, res) => {
  try {
    const { subject_id, teacher_id, room_id, student_group, day_of_week, start_time, end_time } = req.body;
    const scheduleId = req.params.id;

    if (start_time >= end_time) {
      return res.status(400).json({ message: 'เวลาเริ่มต้นต้องน้อยกว่าเวลาสิ้นสุด' });
    }

    const conflictQuery =
      'SELECT s.*, sub.name AS subject_name, u.full_name AS teacher_name, r.code AS room_code ' +
      'FROM schedules s ' +
      'JOIN subjects sub ON s.subject_id = sub.id ' +
      'JOIN users u ON s.teacher_id = u.id ' +
      'JOIN rooms r ON s.room_id = r.id ' +
      'WHERE s.id != ? AND s.day_of_week = ? ' +
      'AND (s.start_time < ? AND s.end_time > ?) ' +
      'AND (s.room_id = ? OR s.teacher_id = ? OR s.student_group = ?)';

    const [conflicts] = await db.query(conflictQuery, [
      scheduleId, day_of_week, end_time, start_time, room_id, teacher_id, student_group
    ]);

    if (conflicts.length > 0) {
      const c = conflicts[0];
      let reason = 'เวลาซ้อนทับกัน: ';
      if (c.room_id == room_id) reason += 'ห้อง ' + c.room_code + ' ถูกใช้งานอยู่ (' + c.subject_name + ') ';
      if (c.teacher_id == teacher_id) reason += 'ผู้สอน ' + c.teacher_name + ' ติดสอนวิชาอื่นอยู่ ';
      if (c.student_group === student_group) reason += 'กลุ่มเรียน ' + c.student_group + ' มีเรียนวิชาอื่นอยู่ ';
      return res.status(409).json({ message: reason });
    }

    await db.query(
      'UPDATE schedules SET subject_id=?, teacher_id=?, room_id=?, student_group=?, day_of_week=?, start_time=?, end_time=? WHERE id=?',
      [subject_id, teacher_id, room_id, student_group, day_of_week, start_time, end_time, scheduleId]
    );
    res.json({ message: 'แก้ไขตารางเรียน-สอนสำเร็จ' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', verifyToken, authorizeRoles('SuperAdmin', 'Admin'), async (req, res) => {
  try {
    await db.query('DELETE FROM schedules WHERE id = ?', [req.params.id]);
    res.json({ message: 'ลบรายการสำเร็จ' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;