"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteBatch = exports.updateBatch = exports.createBatch = exports.getBatches = void 0;
const db_js_1 = require("../config/db.js");
const getBatches = (req, res) => {
    const { course_id } = req.query;
    let query = `
    SELECT b.*, c.name as course_name,
      (SELECT COUNT(*) FROM students s WHERE s.batch_id = b.id AND s.status = 'active') as enrolled_students
    FROM batches b
    JOIN courses c ON b.course_id = c.id
    WHERE 1=1
  `;
    const params = [];
    if (course_id) {
        query += ` AND b.course_id = ?`;
        params.push(course_id);
    }
    query += ` ORDER BY b.id DESC`;
    const batches = db_js_1.db.prepare(query).all(...params);
    res.json(batches);
};
exports.getBatches = getBatches;
const createBatch = (req, res) => {
    const { batch_name, course_id, start_date, end_date, timing, days, max_students, status } = req.body;
    if (!batch_name || !course_id || !start_date || !timing || !days) {
        return res.status(400).json({ message: 'Missing required batch fields' });
    }
    const result = db_js_1.db.prepare(`
    INSERT INTO batches (batch_name, course_id, start_date, end_date, timing, days, max_students, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(batch_name, course_id, start_date, end_date || null, timing, days, max_students || 40, status || 'active');
    res.status(201).json({ message: 'Batch created successfully', id: result.lastInsertRowid });
};
exports.createBatch = createBatch;
const updateBatch = (req, res) => {
    const { id } = req.params;
    const { batch_name, course_id, start_date, end_date, timing, days, max_students, status } = req.body;
    db_js_1.db.prepare(`
    UPDATE batches SET
      batch_name = COALESCE(?, batch_name),
      course_id = COALESCE(?, course_id),
      start_date = COALESCE(?, start_date),
      end_date = COALESCE(?, end_date),
      timing = COALESCE(?, timing),
      days = COALESCE(?, days),
      max_students = COALESCE(?, max_students),
      status = COALESCE(?, status)
    WHERE id = ?
  `).run(batch_name, course_id, start_date, end_date, timing, days, max_students, status, id);
    res.json({ message: 'Batch updated successfully' });
};
exports.updateBatch = updateBatch;
const deleteBatch = (req, res) => {
    const { id } = req.params;
    const enrolled = db_js_1.db.prepare(`SELECT COUNT(*) as count FROM students WHERE batch_id = ?`).get(id);
    if (enrolled && enrolled.count > 0) {
        return res.status(400).json({ message: `Cannot delete batch with ${enrolled.count} active students.` });
    }
    db_js_1.db.prepare(`DELETE FROM batches WHERE id = ?`).run(id);
    res.json({ message: 'Batch deleted successfully' });
};
exports.deleteBatch = deleteBatch;
