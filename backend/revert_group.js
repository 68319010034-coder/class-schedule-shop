const db = require('./src/config/db');
(async () => {
  await db.query("UPDATE schedules SET student_group = 'ทวิ ปวส.2/3'");
  await db.query("UPDATE users SET student_group = 'ทวิ ปวส.2/3' WHERE role = 'customer'");
  console.log('✅ เปลี่ยนกลุ่มเรียนกลับเป็น ทวิ ปวส.2/3 เรียบร้อยแล้ว!');
  process.exit(0);
})();