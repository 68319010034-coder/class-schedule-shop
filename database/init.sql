SET NAMES utf8mb4;
DROP TABLE IF EXISTS schedules;
DROP TABLE IF EXISTS subjects;
DROP TABLE IF EXISTS rooms;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    short_name VARCHAR(50) NULL,
    role ENUM('SuperAdmin', 'Admin', 'staff', 'customer') NOT NULL DEFAULT 'customer',
    student_group VARCHAR(100) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE subjects (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(20) NOT NULL UNIQUE,
    name VARCHAR(150) NOT NULL,
    theory_hours INT NOT NULL DEFAULT 0,
    practice_hours INT NOT NULL DEFAULT 0,
    credits INT NOT NULL DEFAULT 0,
    total_hours INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE rooms (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(30) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    capacity INT NOT NULL DEFAULT 40
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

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

-- ผู้ใช้งานระบบ (รหัสผ่านเริ่มต้น: 123456)
INSERT INTO users (id, username, password, full_name, short_name, role, student_group) VALUES
(1, 'superadmin', 'seed', 'ผู้ดูแลระบบสูงสุด (SuperAdmin)', 'Admin', 'SuperAdmin', NULL),
(2, 'admin', 'seed', 'เจ้าหน้าที่งานพัฒนาหลักสูตรฯ', 'เจ้าหน้าที่', 'Admin', NULL),
(3, 'sukanya', 'seed', 'นางสุกัญญา ดนัยสวัสดิ์', 'สุกัญญา', 'staff', NULL),
(4, 'nongyao', 'seed', 'อ.นงค์เยาว์', 'นงค์เยาว์', 'staff', NULL),
(5, 'thotsaphon', 'seed', 'อ.ทศพร', 'ทศพร', 'staff', NULL),
(6, 'juthaphan', 'seed', 'อ.จุฑาพันธ์', 'จุฑาพันธ์', 'staff', NULL),
(7, 'suwich', 'seed', 'อ.สุวิช', 'สุวิช', 'staff', NULL),
(8, 'niphaphon', 'seed', 'อ.นิภาภรณ์', 'นิภาภรณ์', 'staff', NULL),
(9, 'student1', 'seed', 'นักศึกษา สทศ.2/3 ทวิ', 'นักศึกษา', 'customer', '683190103 สทศ.2/3 ทวิ');

-- รายวิชาตามตารางเรียนจริง
INSERT INTO subjects (id, code, name, theory_hours, practice_hours, credits, total_hours) VALUES
(1, '30000-1202', 'การเขียนและการนำเสนอโครงงานภาษาอังกฤษ', 0, 2, 1, 2),
(2, '30000-1401', 'คณิตศาสตร์และสถิติเพื่องานอาชีพ', 3, 0, 3, 3),
(3, '30000-2002', 'กิจกรรมองค์การวิชาชีพ 1', 0, 2, 0, 2),
(4, '31900-1002', 'การจัดการข้อมูลขนาดใหญ่เบื้องต้น', 1, 2, 2, 3),
(5, '31901-2005', 'การพัฒนาซอฟต์แวร์ด้วยเทคโนโลยี Back-End', 1, 4, 3, 5),
(6, '31901-2006', 'การพัฒนาซอฟต์แวร์เชิงวัตถุ', 1, 4, 3, 5),
(7, '31901-2009', 'การพัฒนาซอฟต์แวร์สำหรับอุปกรณ์เคลื่อนที่', 1, 4, 3, 5),
(8, '31901-2015', 'โครงงานด้านเทคโนโลยีสารสนเทศ', 0, 12, 4, 4),
(9, 'Home Room', 'ชั่วโมงพบครูที่ปรึกษา', 0, 0, 0, 1);

-- ห้องเรียน
INSERT INTO rooms (id, code, name, capacity) VALUES
(1, '222', 'ห้องปฏิบัติการ 222', 40),
(2, '223', 'ห้องปฏิบัติการ 223', 40),
(3, '232', 'ห้องปฏิบัติการ 232', 40),
(4, '1126', 'ห้องเรียน 1126', 40),
(5, '1123', 'ห้องเรียน 1123', 40),
(6, 'สทศ 23', 'ห้อง สทศ 23', 40);

-- ตารางเรียนกลุ่ม 683190103 สทศ.2/3 ทวิ
INSERT INTO schedules (subject_id, teacher_id, room_id, student_group, day_of_week, start_time, end_time) VALUES
-- วันจันทร์
(7, 4, 1, '683190103 สทศ.2/3 ทวิ', 'Monday', '08:00:00', '11:00:00'),
(4, 3, 2, '683190103 สทศ.2/3 ทวิ', 'Monday', '12:00:00', '15:00:00'),
-- วันอังคาร
(5, 5, 3, '683190103 สทศ.2/3 ทวิ', 'Tuesday', '08:00:00', '11:00:00'),
(8, 3, 2, '683190103 สทศ.2/3 ทวิ', 'Tuesday', '12:00:00', '16:00:00'),
-- วันพุธ
(9, 3, 6, '683190103 สทศ.2/3 ทวิ', 'Wednesday', '08:00:00', '09:00:00'),
(7, 4, 1, '683190103 สทศ.2/3 ทวิ', 'Wednesday', '09:00:00', '11:00:00'),
(6, 6, 2, '683190103 สทศ.2/3 ทวิ', 'Wednesday', '12:00:00', '14:00:00'),
(3, 3, 6, '683190103 สทศ.2/3 ทวิ', 'Wednesday', '14:00:00', '16:00:00'),
-- วันพฤหัสบดี
(6, 6, 2, '683190103 สทศ.2/3 ทวิ', 'Thursday', '08:00:00', '11:00:00'),
(5, 5, 3, '683190103 สทศ.2/3 ทวิ', 'Thursday', '12:00:00', '14:00:00'),
-- วันศุกร์
(1, 7, 4, '683190103 สทศ.2/3 ทวิ', 'Friday', '08:00:00', '10:00:00'),
(2, 8, 5, '683190103 สทศ.2/3 ทวิ', 'Friday', '10:00:00', '11:00:00'),
(2, 8, 5, '683190103 สทศ.2/3 ทวิ', 'Friday', '12:00:00', '14:00:00');