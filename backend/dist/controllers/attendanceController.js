"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAttendanceHistory = exports.saveBatchAttendance = exports.getBatchAttendanceForDate = void 0;
const db_js_1 = require("../config/db.js");
const getBatchAttendanceForDate = (req, res) => {
    const { batch_id, date } = req.query;
    if (!batch_id || !date) {
        return res.status(400).json({ message: 'batch_id and date parameters are required' });
    }
    const students = db_js_1.db.prepare(`
    SELECT 
      s.id as student_id,
      s.student_id as code,
      s.full_name,
      s.mobile,
      COALESCE(a.status, 'present') as status,
      a.remarks
    FROM students s
    LEFT JOIN attendance a ON s.id = a.student_id AND a.date = ?
    WHERE s.batch_id = ? AND s.status = 'active'
    ORDER BY s.student_id ASC
  `).all(date, batch_id);
    res.json(students);
};
exports.getBatchAttendanceForDate = getBatchAttendanceForDate;
const saveBatchAttendance = (req, res) => {
    const { batch_id, date, records } = req.body; // records: Array<{ student_id: number, status: 'present'|'absent', remarks?: string }>
    if (!batch_id || !date || !Array.isArray(records)) {
        return res.status(400).json({ message: 'batch_id, date, and valid records array required' });
    }
    const upsertStmt = db_js_1.db.prepare(`
    INSERT INTO attendance (student_id, batch_id, date, status, remarks)
    VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(student_id, date) DO UPDATE SET
      status = excluded.status,
      remarks = excluded.remarks
  `);
    const saveTx = db_js_1.db.transaction(() => {
        for (const record of records) {
            upsertStmt.run(record.student_id, batch_id, date, record.status, record.remarks || null);
        }
    });
    try {
        saveTx();
        res.json({ message: `Attendance saved for ${records.length} students on ${date}` });
    }
    catch (error) {
        res.status(500).json({ message: error.message || 'Failed to save attendance' });
    }
};
exports.saveBatchAttendance = saveBatchAttendance;
const getAttendanceHistory = (req, res) => {
    const { batch_id, start_date, end_date } = req.query;
    let query = `
    SELECT 
      a.date,
      b.batch_name,
      c.name as course_name,
      COUNT(a.id) as total_students,
      SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) as present_count,
      SUM(CASE WHEN a.status = 'absent' THEN 1 ELSE 0 END) as absent_count
    FROM attendance a
    JOIN batches b ON a.batch_id = b.id
    JOIN courses c ON b.course_id = c.id
    WHERE 1=1
  `;
    const params = [];
    if (batch_id) {
        query += ` AND a.batch_id = ?`;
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
    query += ` GROUP BY a.date, a.batch_id ORDER BY a.date DESC LIMIT 50`;
    const history = db_js_1.db.prepare(query).all(...params);
    res.json(history);
};
exports.getAttendanceHistory = getAttendanceHistory;
