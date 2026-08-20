"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteAnnouncement = exports.createAnnouncement = exports.getAnnouncements = void 0;
const db_js_1 = require("../config/db.js");
const getAnnouncements = (req, res) => {
    const { course_id, batch_id } = req.query;
    let query = `
    SELECT a.*, c.name as course_name, b.batch_name
    FROM announcements a
    LEFT JOIN courses c ON a.target_course_id = c.id
    LEFT JOIN batches b ON a.target_batch_id = b.id
    WHERE 1=1
  `;
    const params = [];
    if (course_id) {
        query += ` AND (a.target_course_id IS NULL OR a.target_course_id = ?)`;
        params.push(course_id);
    }
    if (batch_id) {
        query += ` AND (a.target_batch_id IS NULL OR a.target_batch_id = ?)`;
        params.push(batch_id);
    }
    query += ` ORDER BY a.date DESC, a.id DESC`;
    const announcements = db_js_1.db.prepare(query).all(...params);
    res.json(announcements);
};
exports.getAnnouncements = getAnnouncements;
const createAnnouncement = (req, res) => {
    const { title, message, target_course_id, target_batch_id, priority, date } = req.body;
    if (!title || !message) {
        return res.status(400).json({ message: 'Title and message are required' });
    }
    const result = db_js_1.db.prepare(`
    INSERT INTO announcements (title, message, target_course_id, target_batch_id, priority, date)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(title, message, target_course_id || null, target_batch_id || null, priority || 'Normal', date || new Date().toISOString().split('T')[0]);
    res.status(201).json({ message: 'Announcement published successfully', id: result.lastInsertRowid });
};
exports.createAnnouncement = createAnnouncement;
const deleteAnnouncement = (req, res) => {
    const { id } = req.params;
    db_js_1.db.prepare(`DELETE FROM announcements WHERE id = ?`).run(id);
    res.json({ message: 'Announcement deleted successfully' });
};
exports.deleteAnnouncement = deleteAnnouncement;
