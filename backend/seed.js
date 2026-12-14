const bcrypt = require('bcryptjs');
const db = require('./src/config/db');

(async () => {
  try {
    const hash = await bcrypt.hash('123456', 10);

    // ปิดการตรวจสอบ Foreign Key ชั่วคราวและลบตารางโครงสร้างเก่าออก
    await db.query('SET FOREIGN_KEY_CHECKS = 0');
    await db.query('DROP TABLE IF EXISTS schedules');
    await db.query('DROP TABLE IF EXISTS subjects');
    await db.query('DROP TABLE IF EXISTS rooms');
    await db.query('SET FOREIGN_KEY_CHECKS = 1');

    // อัปเดตคอลัมน์ในตาราง users หากยังไม่มี
    try { await db.query('ALTER TABLE users ADD COLUMN short_name VARCHAR(50) NULL AFTER full_name'); } catch (e) {}
    try { await db.query('ALTER TABLE users ADD COLUMN student_group VARCHAR(100) NULL'); } catch (e) {}

    // สร้างตารางใหม่ด้วยโครงสร้างที่ถูกต้องครบถ้วน
    await db.query(`
      CREATE TABLE subjects (
        id INT AUTO_INCREMENT PRIMARY KEY,
        code VARCHAR(20) NOT NULL UNIQUE,
        name VARCHAR(150) NOT NULL,
        theory_hours INT NOT NULL DEFAULT 0,
        practice_hours INT NOT NULL DEFAULT 0,
        credits INT NOT NULL DEFAULT 0,
        total_hours INT NOT NULL DEFAULT 0
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    await db.query(`
      CREATE TABLE rooms (
        id INT AUTO_INCREMENT PRIMARY KEY,
        code VARCHAR(30) NOT NULL UNIQUE,
        name VARCHAR(100) NOT NULL,
        capacity INT NOT NULL DEFAULT 40
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    await db.query(`
      CREATE TABLE schedules (
        id INT AUTO_INCREMENT PRIMARY KEY,
        subject_id INT NOT NULL,
        teacher_id INT NOT NULL,
        room_id INT NOT NULL,
        student_group VARCHAR(100) NOT NULL,
        day_of_week ENUM('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday') NOT NULL,
        start_time TIME NOT NULL,
        end_time TIME NOT NULL,
        FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE,
        FOREIGN KEY (teacher_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // เพิ่มข้อมูลรายวิชา
    const subjects = [
      ['30000-1202', 'การเขียนและการนำเสนอโครงงานภาษาอังกฤษ', 0, 2, 1, 2],
      ['30000-1401', 'คณิตศาสตร์และสถิติเพื่องานอาชีพ', 3, 0, 3, 3],
      ['30000-2002', 'กิจกรรมองค์การวิชาชีพ 1', 0, 2, 0, 2],
      ['31900-1002', 'การจัดการข้อมูลขนาดใหญ่เบื้องต้น', 1, 2, 2, 3],
      ['31901-2005', 'การพัฒนาซอฟต์แวร์ด้วยเทคโนโลยี Back-End', 1, 4, 3, 5],
      ['31901-2006', 'การพัฒนาซอฟต์แวร์เชิงวัตถุ', 1, 4, 3, 5],
      ['31901-2009', 'การพัฒนาซอฟต์แวร์สำหรับอุปกรณ์เคลื่อนที่', 1, 4, 3, 5],
      ['31901-2015', 'โครงงานด้านเทคโนโลยีสารสนเทศ', 0, 12, 4, 4],
      ['Home Room', 'ชั่วโมงพบครูที่ปรึกษา', 0, 0, 0, 1]
    ];

    for (const s of subjects) {
      await db.query(
        'INSERT INTO subjects (code, name, theory_hours, practice_hours, credits, total_hours) VALUES (?, ?, ?, ?, ?, ?)',
        s
      );
    }

    // เพิ่มข้อมูลห้องเรียน
    const rooms = [
      ['222', 'ห้องปฏิบัติการ 222', 40],
      ['223', 'ห้องปฏิบัติการ 223', 40],
      ['232', 'ห้องปฏิบัติการ 232', 40],
      ['1126', 'ห้องเรียน 1126', 40],
      ['1123', 'ห้องเรียน 1123', 40],
      ['สทศ 23', 'ห้อง สทศ 23', 40]
    ];

    for (const r of rooms) {
      await db.query(
        'INSERT INTO rooms (code, name, capacity) VALUES (?, ?, ?)',
        r
      );
    }

    // เพิ่มข้อมูลผู้ดูแลระบบและครูผู้สอน
    const users = [
      ['superadmin', hash, 'ผู้ดูแลระบบสูงสุด (SuperAdmin)', 'Admin', 'SuperAdmin'],
      ['admin', hash, 'เจ้าหน้าที่งานพัฒนาหลักสูตรฯ', 'เจ้าหน้าที่', 'Admin'],
      ['sukanya', hash, 'นางสุกัญญา ดนัยสวัสดิ์', 'สุกัญญา', 'staff'],
      ['nongyao', hash, 'อ.นงค์เยาว์', 'นงค์เยาว์', 'staff'],
      ['thotsaphon', hash, 'อ.ทศพร', 'ทศพร', 'staff'],
      ['juthaphan', hash, 'อ.จุฑาพันธ์', 'จุฑาพันธ์', 'staff'],
      ['suwich', hash, 'อ.สุวิช', 'สุวิช', 'staff'],
      ['niphaphon', hash, 'อ.นิภาภรณ์', 'นิภาภรณ์', 'staff']
    ];

    for (const u of users) {
      await db.query(
        'INSERT IGNORE INTO users (username, password, full_name, short_name, role) VALUES (?, ?, ?, ?, ?)',
        u
      );
    }

    const [[subCount]] = await db.query('SELECT COUNT(*) AS c FROM subjects');
    const [[roomCount]] = await db.query('SELECT COUNT(*) AS c FROM rooms');
    const [[teachCount]] = await db.query("SELECT COUNT(*) AS c FROM users WHERE role = 'staff'");

    console.log(`✅ รีเซ็ตตารางและเพิ่มข้อมูลสำเร็จ! รายวิชา: ${subCount.c} วิชา | ห้องเรียน: ${roomCount.c} ห้อง | ครูผู้สอน: ${teachCount.c} ท่าน`);
    process.exit(0);
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
})();