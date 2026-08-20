"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteCourse = exports.updateCourse = exports.createCourse = exports.getCourses = void 0;
const db_js_1 = require("../config/db.js");
const getCourses = (req, res) => {
    const courses = db_js_1.db.prepare(`
    SELECT c.*, 
      (SELECT COUNT(*) FROM students s WHERE s.course_id = c.id AND s.status = 'active') as enrolled_students,
      (SELECT COUNT(*) FROM batches b WHERE b.course_id = c.id) as total_batches
    FROM courses c
    ORDER BY c.id DESC
  `).all();
    res.json(courses);
};
exports.getCourses = getCourses;
const createCourse = (req, res) => {
    const { name, description, duration, fees, status } = req.body;
    if (!name || !duration || fees === undefined) {
        return res.status(400).json({ message: 'Course name, duration, and fees are required' });
    }
    const result = db_js_1.db.prepare(`
    INSERT INTO courses (name, description, duration, fees, status)
    VALUES (?, ?, ?, ?, ?)
  `).run(name, description || '', duration, Number(fees), status || 'active');
    res.status(201).json({ message: 'Course created successfully', id: result.lastInsertRowid });
};
exports.createCourse = createCourse;
const updateCourse = (req, res) => {
    const { id } = req.params;
    const { name, description, duration, fees, status } = req.body;
    db_js_1.db.prepare(`
    UPDATE courses SET
      name = COALESCE(?, name),
      description = COALESCE(?, description),
      duration = COALESCE(?, duration),
      fees = COALESCE(?, fees),
      status = COALESCE(?, status)
    WHERE id = ?
  `).run(name, description, duration, fees, status, id);
    res.json({ message: 'Course updated successfully' });
};
exports.updateCourse = updateCourse;
const deleteCourse = (req, res) => {
    const { id } = req.params;
    const enrolled = db_js_1.db.prepare(`SELECT COUNT(*) as count FROM students WHERE course_id = ?`).get(id);
    if (enrolled && enrolled.count > 0) {
        return res.status(400).json({ message: `Cannot delete course with ${enrolled.count} enrolled students. Deactivate it instead.` });
    }
    db_js_1.db.prepare(`DELETE FROM courses WHERE id = ?`).run(id);
    res.json({ message: 'Course deleted successfully' });
};
exports.deleteCourse = deleteCourse;
