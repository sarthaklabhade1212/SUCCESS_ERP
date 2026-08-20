import { Response } from 'express';
import bcrypt from 'bcryptjs';
import { db } from '../config/db.js';
import { AuthRequest } from '../middleware/authMiddleware.js';

export const getStudents = (req: AuthRequest, res: Response) => {
  const { search, course_id, batch_id, status, fees_status } = req.query;

  let query = `
    SELECT 
      s.*, 
      c.name as course_name, 
      b.batch_name,
      u.username,
      (
        SELECT ROUND(CAST(COUNT(CASE WHEN a.status = 'present' THEN 1 END) AS FLOAT) * 100 / MAX(COUNT(a.id), 1), 1)
        FROM attendance a WHERE a.student_id = s.id
      ) as attendance_percentage
    FROM students s
    JOIN courses c ON s.course_id = c.id
    JOIN batches b ON s.batch_id = b.id
    JOIN users u ON s.user_id = u.id
    WHERE 1=1
  `;
  const params: any[] = [];

  if (search) {
    query += ` AND (s.full_name LIKE ? OR s.student_id LIKE ? OR s.mobile LIKE ? OR s.email LIKE ?)`;
    const searchPattern = `%${search}%`;
    params.push(searchPattern, searchPattern, searchPattern, searchPattern);
  }

  if (course_id) {
    query += ` AND s.course_id = ?`;
    params.push(course_id);
  }

  if (batch_id) {
    query += ` AND s.batch_id = ?`;
    params.push(batch_id);
  }

  if (status) {
    query += ` AND s.status = ?`;
    params.push(status);
  }

  if (fees_status) {
    if (fees_status === 'paid') {
      query += ` AND s.pending_fees <= 0`;
    } else if (fees_status === 'pending') {
      query += ` AND s.pending_fees > 0`;
    }
  }

  query += ` ORDER BY s.id DESC`;

  const students = db.prepare(query).all(...params);
  res.json(students);
};

export const getStudentById = (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  // Security check for student role: can only view their own profile
  if (req.user?.role === 'student') {
    const loggedInStudent = db.prepare(`SELECT id FROM students WHERE user_id = ?`).get(req.user.id) as any;
    if (!loggedInStudent || loggedInStudent.id !== Number(id)) {
      return res.status(403).json({ message: 'Access denied to other student profiles' });
    }
  }

  const student = db.prepare(`
    SELECT 
      s.*, 
      c.name as course_name, 
      b.batch_name,
      u.username
    FROM students s
    JOIN courses c ON s.course_id = c.id
    JOIN batches b ON s.batch_id = b.id
    JOIN users u ON s.user_id = u.id
    WHERE s.id = ?
  `).get(id) as any;

  if (!student) {
    return res.status(404).json({ message: 'Student not found' });
  }

  // Attendance statistics
  const attendanceStats = db.prepare(`
    SELECT 
      COUNT(*) as total_classes,
      SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END) as present_count,
      SUM(CASE WHEN status = 'absent' THEN 1 ELSE 0 END) as absent_count
    FROM attendance
    WHERE student_id = ?
  `).get(id) as any;

  const attendanceRecords = db.prepare(`
    SELECT * FROM attendance WHERE student_id = ? ORDER BY date DESC LIMIT 30
  `).all(id);

  // Fee payment history
  const paymentHistory = db.prepare(`
    SELECT * FROM fees_payments WHERE student_id = ? ORDER BY payment_date DESC
  `).all(id);

  // Exam results
  const examResults = db.prepare(`
    SELECT er.*, e.title as exam_title, e.subject, e.total_marks, e.exam_date
    FROM exam_results er
    JOIN exams e ON er.exam_id = e.id
    WHERE er.student_id = ?
    ORDER BY e.exam_date DESC
  `).all(id);

  // Study materials for course/batch
  const studyMaterials = db.prepare(`
    SELECT * FROM study_materials 
    WHERE course_id = ? AND (batch_id IS NULL OR batch_id = ?)
    ORDER BY created_at DESC
  `).all(student.course_id, student.batch_id);

  const totalClasses = attendanceStats.total_classes || 0;
  const presentCount = attendanceStats.present_count || 0;
  const absentCount = attendanceStats.absent_count || 0;
  const attendancePercentage = totalClasses > 0 ? Number(((presentCount / totalClasses) * 100).toFixed(1)) : 100;

  res.json({
    student,
    attendance: {
      totalClasses,
      presentCount,
      absentCount,
      percentage: attendancePercentage,
      records: attendanceRecords,
    },
    payments: paymentHistory,
    exams: examResults,
    materials: studyMaterials,
  });
};

export const createStudent = (req: AuthRequest, res: Response) => {
  const {
    full_name,
    dob,
    gender,
    mobile,
    email,
    address,
    city,
    parent_name,
    parent_mobile,
    student_id,
    course_id,
    batch_id,
    admission_date,
    previous_education,
    password,
    total_fees,
    paid_fees,
  } = req.body;

  if (!full_name || !mobile || !student_id || !course_id || !batch_id) {
    return res.status(400).json({ message: 'Missing required student fields' });
  }

  // Check if student_id or username exists
  const existingUser = db.prepare(`SELECT id FROM users WHERE username = ?`).get(student_id);
  if (existingUser) {
    return res.status(400).json({ message: `Student ID / Username '${student_id}' already exists.` });
  }

  const course = db.prepare(`SELECT fees FROM courses WHERE id = ?`).get(course_id) as any;
  if (!course) {
    return res.status(400).json({ message: 'Invalid course selection' });
  }

  const finalTotalFees = Number(total_fees || course.fees);
  const initialPaid = Number(paid_fees || 0);
  const pendingFees = Math.max(0, finalTotalFees - initialPaid);
  const passwordHash = bcrypt.hashSync(password || 'student123', 10);

  const insertUser = db.prepare(`
    INSERT INTO users (username, password_hash, role, name, email)
    VALUES (?, ?, 'student', ?, ?)
  `);

  const insertStudent = db.prepare(`
    INSERT INTO students (
      student_id, user_id, full_name, dob, gender, mobile, email, address, city,
      parent_name, parent_mobile, course_id, batch_id, admission_date, previous_education,
      total_fees, paid_fees, pending_fees, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')
  `);

  const createTransaction = db.transaction(() => {
    const userResult = insertUser.run(student_id, passwordHash, full_name, email || `${student_id.toLowerCase()}@sca.edu`);
    const userId = Number(userResult.lastInsertRowid);

    const studentResult = insertStudent.run(
      student_id,
      userId,
      full_name,
      dob || null,
      gender || 'Other',
      mobile,
      email || null,
      address || null,
      city || 'Yeola',
      parent_name || null,
      parent_mobile || null,
      course_id,
      batch_id,
      admission_date || new Date().toISOString().split('T')[0],
      previous_education || null,
      finalTotalFees,
      initialPaid,
      pendingFees
    );
    const newStudentId = Number(studentResult.lastInsertRowid);

    // If initial payment recorded, create receipt
    if (initialPaid > 0) {
      const receiptNo = `REC-${Date.now().toString().slice(-6)}`;
      db.prepare(`
        INSERT INTO fees_payments (receipt_no, student_id, amount, payment_date, payment_mode, remarks)
        VALUES (?, ?, ?, ?, 'Cash', 'Initial fee payment during admission')
      `).run(receiptNo, newStudentId, initialPaid, admission_date || new Date().toISOString().split('T')[0]);
    }

    return newStudentId;
  });

  try {
    const newId = createTransaction();
    res.status(201).json({ message: 'Student registered successfully', studentId: newId });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to create student' });
  }
};

export const updateStudent = (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const {
    full_name,
    dob,
    gender,
    mobile,
    email,
    address,
    city,
    parent_name,
    parent_mobile,
    course_id,
    batch_id,
    status,
    total_fees,
  } = req.body;

  const existingStudent = db.prepare(`SELECT * FROM students WHERE id = ?`).get(id) as any;
  if (!existingStudent) {
    return res.status(404).json({ message: 'Student not found' });
  }

  const updatedTotal = total_fees !== undefined ? Number(total_fees) : existingStudent.total_fees;
  const newPending = Math.max(0, updatedTotal - existingStudent.paid_fees);

  db.prepare(`
    UPDATE students SET
      full_name = ?,
      dob = ?,
      gender = ?,
      mobile = ?,
      email = ?,
      address = ?,
      city = ?,
      parent_name = ?,
      parent_mobile = ?,
      course_id = ?,
      batch_id = ?,
      status = ?,
      total_fees = ?,
      pending_fees = ?
    WHERE id = ?
  `).run(
    full_name || existingStudent.full_name,
    dob || existingStudent.dob,
    gender || existingStudent.gender,
    mobile || existingStudent.mobile,
    email || existingStudent.email,
    address || existingStudent.address,
    city || existingStudent.city,
    parent_name || existingStudent.parent_name,
    parent_mobile || existingStudent.parent_mobile,
    course_id || existingStudent.course_id,
    batch_id || existingStudent.batch_id,
    status || existingStudent.status,
    updatedTotal,
    newPending,
    id
  );

  // Update linked user name/email
  db.prepare(`UPDATE users SET name = ?, email = ? WHERE id = ?`).run(
    full_name || existingStudent.full_name,
    email || existingStudent.email,
    existingStudent.user_id
  );

  res.json({ message: 'Student updated successfully' });
};

export const deleteStudent = (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const student = db.prepare(`SELECT user_id FROM students WHERE id = ?`).get(id) as any;

  if (!student) {
    return res.status(404).json({ message: 'Student not found' });
  }

  // Deleting user will cascade delete student record and associated items
  db.prepare(`DELETE FROM users WHERE id = ?`).run(student.user_id);
  res.json({ message: 'Student deactivated/deleted successfully' });
};
