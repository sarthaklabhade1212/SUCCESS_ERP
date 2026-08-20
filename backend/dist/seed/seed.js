"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.seedData = seedData;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const db_js_1 = require("../config/db.js");
function seedData() {
    console.log('🌱 Starting Database Seeding for Success Career Academy ERP...');
    (0, db_js_1.initDatabase)();
    // Clean existing tables
    db_js_1.db.exec(`
    DELETE FROM notifications;
    DELETE FROM announcements;
    DELETE FROM study_materials;
    DELETE FROM exam_results;
    DELETE FROM exams;
    DELETE FROM fees_payments;
    DELETE FROM attendance;
    DELETE FROM students;
    DELETE FROM batches;
    DELETE FROM courses;
    DELETE FROM users;
  `);
    const adminPasswordHash = bcryptjs_1.default.hashSync('admin123', 10);
    const studentPasswordHash = bcryptjs_1.default.hashSync('student123', 10);
    // 1. Create Admin User
    const adminUser = db_js_1.db.prepare(`
    INSERT INTO users (username, password_hash, role, name, email)
    VALUES ('admin', ?, 'admin', 'Academy Director', 'admin@successcareer.edu.in')
  `).run(adminPasswordHash);
    // 2. Create Courses
    const insertCourse = db_js_1.db.prepare(`
    INSERT INTO courses (name, description, duration, fees, status)
    VALUES (?, ?, ?, ?, 'active')
  `);
    const mpscId = Number(insertCourse.run('MPSC Rajyaseva & Combine', 'Comprehensive guidance for Maharashtra Public Service Commission exams.', '12 Months', 25000).lastInsertRowid);
    const rrbId = Number(insertCourse.run('Railway Recruitment Board (RRB)', 'Focused coaching for RRB NTPC, Group D, and ALP examinations.', '6 Months', 15000).lastInsertRowid);
    const policeId = Number(insertCourse.run('Police Bharti Fastrack', 'Physical & written exam preparation for Maharashtra Police Bharti.', '4 Months', 12000).lastInsertRowid);
    const bankingId = Number(insertCourse.run('Banking IBPS / SBI PO & Clerk', 'Quantitative, Reasoning, English, and Banking Awareness mastery.', '6 Months', 18000).lastInsertRowid);
    // 3. Create Batches
    const insertBatch = db_js_1.db.prepare(`
    INSERT INTO batches (batch_name, course_id, start_date, end_date, timing, days, max_students, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'active')
  `);
    const mpscBatch1 = Number(insertBatch.run('MPSC Morning Batch 01', mpscId, '2026-01-10', '2026-12-30', '09:00 AM - 11:30 AM', 'Mon - Sat', 40).lastInsertRowid);
    const rrbBatch1 = Number(insertBatch.run('RRB Evening Batch 01', rrbId, '2026-02-01', '2026-08-01', '04:00 PM - 06:30 PM', 'Mon - Fri', 35).lastInsertRowid);
    const policeBatch1 = Number(insertBatch.run('Police Bharti Super 30', policeId, '2026-03-01', '2026-07-01', '07:00 AM - 09:00 AM', 'Mon - Sat', 30).lastInsertRowid);
    const bankingBatch1 = Number(insertBatch.run('Banking Target 2026', bankingId, '2026-01-15', '2026-07-15', '11:30 AM - 01:30 PM', 'Mon - Fri', 40).lastInsertRowid);
    // 4. Sample Students List
    const sampleStudents = [
        {
            student_id: 'SCA001',
            name: 'Aarav Shinde',
            mobile: '9823011223',
            email: 'aarav.shinde@gmail.com',
            dob: '2002-05-14',
            gender: 'Male',
            address: 'Main Road, Yeola',
            parent_name: 'Sanjay Shinde',
            parent_mobile: '9823011200',
            course_id: mpscId,
            batch_id: mpscBatch1,
            admission_date: '2026-01-10',
            total_fees: 25000,
            paid_fees: 18000,
            previous_education: 'B.Sc Computer Science',
        },
        {
            student_id: 'SCA002',
            name: 'Snehal Patil',
            mobile: '9764512234',
            email: 'snehal.patil@gmail.com',
            dob: '2003-08-22',
            gender: 'Female',
            address: 'College Road, Yeola',
            parent_name: 'Ramesh Patil',
            parent_mobile: '9764512200',
            course_id: mpscId,
            batch_id: mpscBatch1,
            admission_date: '2026-01-12',
            total_fees: 25000,
            paid_fees: 25000,
            previous_education: 'B.A History',
        },
        {
            student_id: 'SCA003',
            name: 'Rohan Deshmukh',
            mobile: '9422789101',
            email: 'rohan.d@gmail.com',
            dob: '2001-11-05',
            gender: 'Male',
            address: 'Near Station, Yeola',
            parent_name: 'Prakash Deshmukh',
            parent_mobile: '9422789100',
            course_id: rrbId,
            batch_id: rrbBatch1,
            admission_date: '2026-02-01',
            total_fees: 15000,
            paid_fees: 10000,
            previous_education: 'Diploma Mechanical',
        },
        {
            student_id: 'SCA004',
            name: 'Pooja Pawar',
            mobile: '9890123456',
            email: 'pooja.pawar@gmail.com',
            dob: '2002-02-18',
            gender: 'Female',
            address: 'Tilak Nagar, Yeola',
            parent_name: 'Vishnu Pawar',
            parent_mobile: '9890123400',
            course_id: policeId,
            batch_id: policeBatch1,
            admission_date: '2026-03-01',
            total_fees: 12000,
            paid_fees: 12000,
            previous_education: '12th Pass Science',
        },
        {
            student_id: 'SCA005',
            name: 'Aditya Kulkarni',
            mobile: '9158901234',
            email: 'aditya.k@gmail.com',
            dob: '2001-09-30',
            gender: 'Male',
            address: 'Subhash Chowk, Yeola',
            parent_name: 'Dattatray Kulkarni',
            parent_mobile: '9158901200',
            course_id: bankingId,
            batch_id: bankingBatch1,
            admission_date: '2026-01-15',
            total_fees: 18000,
            paid_fees: 12000,
            previous_education: 'B.Com Accounting',
        },
        {
            student_id: 'SCA006',
            name: 'Neha Jadhav',
            mobile: '9822334455',
            email: 'neha.j@gmail.com',
            dob: '2003-04-12',
            gender: 'Female',
            address: 'Market Yard, Yeola',
            parent_name: 'Kashinath Jadhav',
            parent_mobile: '9822334400',
            course_id: mpscId,
            batch_id: mpscBatch1,
            admission_date: '2026-01-14',
            total_fees: 25000,
            paid_fees: 15000,
            previous_education: 'B.Sc Agriculture',
        },
        {
            student_id: 'SCA007',
            name: 'Siddharth More',
            mobile: '9765432109',
            email: 'siddharth.more@gmail.com',
            dob: '2002-12-01',
            gender: 'Male',
            address: 'Nagarsul Road, Yeola',
            parent_name: 'Santosh More',
            parent_mobile: '9765432100',
            course_id: rrbId,
            batch_id: rrbBatch1,
            admission_date: '2026-02-03',
            total_fees: 15000,
            paid_fees: 15000,
            previous_education: 'ITI Electrical',
        },
        {
            student_id: 'SCA008',
            name: 'Priya Gaikwad',
            mobile: '9421567890',
            email: 'priya.g@gmail.com',
            dob: '2003-01-15',
            gender: 'Female',
            address: 'Patel Nagar, Yeola',
            parent_name: 'Sudhakar Gaikwad',
            parent_mobile: '9421567800',
            course_id: policeId,
            batch_id: policeBatch1,
            admission_date: '2026-03-02',
            total_fees: 12000,
            paid_fees: 8000,
            previous_education: '12th Pass Arts',
        },
        {
            student_id: 'SCA009',
            name: 'Tejas Wagh',
            mobile: '9921098765',
            email: 'tejas.wagh@gmail.com',
            dob: '2002-07-09',
            gender: 'Male',
            address: 'Vinchur Road, Yeola',
            parent_name: 'Bhaskar Wagh',
            parent_mobile: '9921098700',
            course_id: bankingId,
            batch_id: bankingBatch1,
            admission_date: '2026-01-18',
            total_fees: 18000,
            paid_fees: 18000,
            previous_education: 'BBA Finance',
        },
        {
            student_id: 'SCA010',
            name: 'Ananya Kale',
            mobile: '9850432198',
            email: 'ananya.kale@gmail.com',
            dob: '2003-10-10',
            gender: 'Female',
            address: 'Manmad Road, Yeola',
            parent_name: 'Vijay Kale',
            parent_mobile: '9850432100',
            course_id: mpscId,
            batch_id: mpscBatch1,
            admission_date: '2026-01-20',
            total_fees: 25000,
            paid_fees: 20000,
            previous_education: 'B.A Political Science',
        },
    ];
    const studentRecords = [];
    for (const s of sampleStudents) {
        const userRes = db_js_1.db.prepare(`
      INSERT INTO users (username, password_hash, role, name, email)
      VALUES (?, ?, 'student', ?, ?)
    `).run(s.student_id, studentPasswordHash, s.name, s.email);
        const userId = Number(userRes.lastInsertRowid);
        const pending = s.total_fees - s.paid_fees;
        const studentRes = db_js_1.db.prepare(`
      INSERT INTO students (
        student_id, user_id, full_name, dob, gender, mobile, email, address, city,
        parent_name, parent_mobile, course_id, batch_id, admission_date, previous_education,
        total_fees, paid_fees, pending_fees, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Yeola', ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')
    `).run(s.student_id, userId, s.name, s.dob, s.gender, s.mobile, s.email, s.address, s.parent_name, s.parent_mobile, s.course_id, s.batch_id, s.admission_date, s.previous_education, s.total_fees, s.paid_fees, pending);
        const sId = Number(studentRes.lastInsertRowid);
        studentRecords.push({ id: sId, student_id: s.student_id, batch_id: s.batch_id });
        // Initial payment receipt
        if (s.paid_fees > 0) {
            const receiptNo = `REC-${Math.floor(100000 + Math.random() * 900000)}`;
            db_js_1.db.prepare(`
        INSERT INTO fees_payments (receipt_no, student_id, amount, payment_date, payment_mode, remarks)
        VALUES (?, ?, ?, ?, 'UPI', 'Admission installment fee payment')
      `).run(receiptNo, sId, s.paid_fees, s.admission_date);
        }
    }
    // 5. Attendance Seed
    const dates = ['2026-08-10', '2026-08-11', '2026-08-12', '2026-08-13', '2026-08-14', '2026-08-15', '2026-08-17', '2026-08-18', '2026-08-19'];
    for (const date of dates) {
        for (const st of studentRecords) {
            // Simulate 90% presence
            const isPresent = Math.random() > 0.12 ? 'present' : 'absent';
            db_js_1.db.prepare(`
        INSERT OR IGNORE INTO attendance (student_id, batch_id, date, status, remarks)
        VALUES (?, ?, ?, ?, ?)
      `).run(st.id, st.batch_id, date, isPresent, isPresent === 'absent' ? 'Personal leave' : null);
        }
    }
    // 6. Create Exams & Results
    const insertExam = db_js_1.db.prepare(`
    INSERT INTO exams (title, course_id, batch_id, subject, exam_date, total_marks)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
    const exam1Id = Number(insertExam.run('MPSC General Studies Mock Test 01', mpscId, mpscBatch1, 'Polity & History', '2026-08-05', 100).lastInsertRowid);
    const exam2Id = Number(insertExam.run('MPSC CSAT Weekly Quiz', mpscId, mpscBatch1, 'Reasoning & Maths', '2026-08-12', 50).lastInsertRowid);
    const exam3Id = Number(insertExam.run('RRB Technical & Aptitude Test 01', rrbId, rrbBatch1, 'Quantitative Aptitude', '2026-08-08', 100).lastInsertRowid);
    // Exam 1 Results for MPSC batch students
    const mpscStudents = studentRecords.filter(s => s.batch_id === mpscBatch1);
    const marksDistribution = [88, 92, 74, 81];
    mpscStudents.forEach((st, idx) => {
        const marks = marksDistribution[idx % marksDistribution.length];
        const pct = Number(((marks / 100) * 100).toFixed(1));
        db_js_1.db.prepare(`
      INSERT INTO exam_results (exam_id, student_id, marks_obtained, percentage, remarks)
      VALUES (?, ?, ?, ?, 'Excellent performance')
    `).run(exam1Id, st.id, marks, pct);
        // Exam 2 scores
        const marks2 = Math.floor(marks / 2) + 2;
        const pct2 = Number(((marks2 / 50) * 100).toFixed(1));
        db_js_1.db.prepare(`
      INSERT INTO exam_results (exam_id, student_id, marks_obtained, percentage, remarks)
      VALUES (?, ?, ?, ?, 'Good accuracy')
    `).run(exam2Id, st.id, marks2, pct2);
    });
    // 7. Study Materials Seed
    const insertMaterial = db_js_1.db.prepare(`
    INSERT INTO study_materials (title, description, course_id, batch_id, material_type, file_url)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
    insertMaterial.run('Indian Constitution & Polity Complete Notes PDF', 'Comprehensive PDF covering Articles 1 to 395, amendments, and landmark Supreme Court judgements.', mpscId, mpscBatch1, 'PDF Notes', 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf');
    insertMaterial.run('MPSC Geography of Maharashtra Maps & Notes', 'High resolution map diagrams and district-wise geographical economic analysis.', mpscId, mpscBatch1, 'Document', 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf');
    insertMaterial.run('RRB NTPC Quantitative Aptitude Shortcut Methods', 'Video lecture playlist demonstrating 30-second problem solving tricks for algebra and arithmetic.', rrbId, rrbBatch1, 'YouTube Link', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ');
    insertMaterial.run('Maharashtra Police Bharti Ground Fitness Guide', 'Official physical standard specifications and 1600m track running schedule.', policeId, policeBatch1, 'PDF Notes', 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf');
    // 8. Announcements Seed
    const insertAnnouncement = db_js_1.db.prepare(`
    INSERT INTO announcements (title, message, target_course_id, target_batch_id, priority, date)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
    insertAnnouncement.run('Sunday Grand Mock Exam Announcement', 'All MPSC Batch 01 students must attend the Full Length Mock Exam on Sunday, 24th August at 09:30 AM sharp.', mpscId, mpscBatch1, 'Urgent', '2026-08-19');
    insertAnnouncement.run('Special Lecture by Guest MPSC Officer', 'We are honored to organize an interactive strategy session with Tehsildar Sir on Friday at 04:00 PM.', null, null, 'High', '2026-08-18');
    insertAnnouncement.run('New Study Material Uploaded on Portal', 'Indian Polity Chapter 4 & 5 Notes are now available under the Study Material tab on your student portal.', mpscId, null, 'Normal', '2026-08-16');
    console.log('✅ Success Career Academy ERP Database Seeding Complete!');
}
// Execute if run directly
if (process.argv[1].endsWith('seed.ts') || process.argv[1].endsWith('seed.js')) {
    seedData();
}
