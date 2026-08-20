"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getReportsData = void 0;
const db_js_1 = require("../config/db.js");
const getReportsData = (req, res) => {
    const { type, course_id, batch_id, start_date, end_date } = req.query;
    if (type === 'students') {
        let query = `
      SELECT 
        s.student_id, s.full_name, s.mobile, s.city, s.admission_date, s.status,
        c.name as course_name, b.batch_name, s.total_fees, s.paid_fees, s.pending_fees
      FROM students s
      JOIN courses c ON s.course_id = c.id
      JOIN batches b ON s.batch_id = b.id
      WHERE 1=1
    `;
        const params = [];
        if (course_id) {
            query += ` AND s.course_id = ?`;
            params.push(course_id);
        }
        if (batch_id) {
            query += ` AND s.batch_id = ?`;
            params.push(batch_id);
        }
        query += ` ORDER BY s.student_id ASC`;
        const data = db_js_1.db.prepare(query).all(...params);
        const summary = db_js_1.db.prepare(`
      SELECT 
        COUNT(*) as total_students,
        SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active_students,
        SUM(CASE WHEN pending_fees > 0 THEN 1 ELSE 0 END) as pending_fee_students
      FROM students
    `).get();
        return res.json({ reportType: 'students', data, summary });
    }
    if (type === 'attendance') {
        let query = `
      SELECT 
        s.student_id, s.full_name, c.name as course_name, b.batch_name,
        COUNT(a.id) as total_classes,
        SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) as present_classes,
        SUM(CASE WHEN a.status = 'absent' THEN 1 ELSE 0 END) as absent_classes,
        ROUND(CAST(SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) AS FLOAT) * 100 / MAX(COUNT(a.id), 1), 1) as percentage
      FROM students s
      JOIN courses c ON s.course_id = c.id
      JOIN batches b ON s.batch_id = b.id
      LEFT JOIN attendance a ON s.id = a.student_id
      WHERE 1=1
    `;
        const params = [];
        if (course_id) {
            query += ` AND s.course_id = ?`;
            params.push(course_id);
        }
        if (batch_id) {
            query += ` AND s.batch_id = ?`;
            params.push(batch_id);
        }
        if (start_date) {
            query += ` AND a.date >= ?`;
            params.push(start_date);
        }
        if (end_date) {
            query += ` AND a.date <= ?`;
            params.push(end_date);
        }
        query += ` GROUP BY s.id ORDER BY percentage ASC`;
        const data = db_js_1.db.prepare(query).all(...params);
        const lowAttendanceCount = data.filter((item) => item.percentage < 75).length;
        return res.json({ reportType: 'attendance', data, summary: { lowAttendanceCount, totalReported: data.length } });
    }
    if (type === 'fees') {
        let query = `
      SELECT 
        fp.receipt_no, fp.amount, fp.payment_date, fp.payment_mode, fp.remarks,
        s.student_id as student_code, s.full_name as student_name,
        c.name as course_name, b.batch_name
      FROM fees_payments fp
      JOIN students s ON fp.student_id = s.id
      JOIN courses c ON s.course_id = c.id
      JOIN batches b ON s.batch_id = b.id
      WHERE 1=1
    `;
        const params = [];
        if (course_id) {
            query += ` AND s.course_id = ?`;
            params.push(course_id);
        }
        if (batch_id) {
            query += ` AND s.batch_id = ?`;
            params.push(batch_id);
        }
        if (start_date) {
            query += ` AND fp.payment_date >= ?`;
            params.push(start_date);
        }
        if (end_date) {
            query += ` AND fp.payment_date <= ?`;
            params.push(end_date);
        }
        query += ` ORDER BY fp.payment_date DESC`;
        const data = db_js_1.db.prepare(query).all(...params);
        const totals = db_js_1.db.prepare(`
      SELECT SUM(total_fees) as total_fees, SUM(paid_fees) as paid_fees, SUM(pending_fees) as pending_fees FROM students
    `).get();
        return res.json({ reportType: 'fees', data, summary: totals });
    }
    if (type === 'exams') {
        let query = `
      SELECT 
        e.title as exam_title, e.subject, e.exam_date, e.total_marks,
        c.name as course_name, b.batch_name,
        COUNT(er.id) as total_students_graded,
        ROUND(AVG(er.marks_obtained), 1) as average_marks,
        ROUND(AVG(er.percentage), 1) as average_percentage,
        MAX(er.marks_obtained) as highest_marks
      FROM exams e
      JOIN courses c ON e.course_id = c.id
      JOIN batches b ON e.batch_id = b.id
      LEFT JOIN exam_results er ON e.id = er.exam_id
      WHERE 1=1
    `;
        const params = [];
        if (course_id) {
            query += ` AND e.course_id = ?`;
            params.push(course_id);
        }
        if (batch_id) {
            query += ` AND e.batch_id = ?`;
            params.push(batch_id);
        }
        query += ` GROUP BY e.id ORDER BY e.exam_date DESC`;
        const data = db_js_1.db.prepare(query).all(...params);
        return res.json({ reportType: 'exams', data });
    }
    return res.status(400).json({ message: 'Valid report type required (students, attendance, fees, exams)' });
};
exports.getReportsData = getReportsData;
