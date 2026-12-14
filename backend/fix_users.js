const db = require('./src/config/db');

(async () => {
  try {
    await db.query("DELETE FROM users WHERE username = 'teacher1' OR full_name LIKE '%สมชาย%'");
    await db.query("UPDATE users SET full_name = 'อ.สุกัญญา' WHERE username = 'sukanya' OR full_name LIKE '%สุกัญญา%'");

    const [teachers] = await db.query("SELECT id, username, full_name FROM users WHERE role = 'staff'");
    console.log('✅ อัปเดตรายชื่อครูผู้สอนสำเร็จ! รายชื่อปัจจุบัน:');
    console.table(teachers);
    process.exit(0);
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
})();