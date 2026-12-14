const db = require('./src/config/db');
(async () => {
  await db.query("UPDATE schedules SET student_group = 'นางสาวชลธิชา ราชสีห์'");
  await db.query("UPDATE users SET student_group = 'นางสาวชลธิชา ราชสีห์', full_name = 'นางสาวชลธิชา ราชสีห์' WHERE role = 'customer'");
  console.log('✅ เปลี่ยนกลุ่มเรียนเป็น นางสาวชลธิชา ราชสีห์ เรียบร้อยแล้ว!');
  process.exit(0);
})();