"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteStudyMaterial = exports.createStudyMaterial = exports.getStudyMaterials = void 0;
const db_js_1 = require("../config/db.js");
const getStudyMaterials = (req, res) => {
    const { course_id, batch_id, material_type } = req.query;
    let query = `
    SELECT sm.*, c.name as course_name, b.batch_name
    FROM study_materials sm
    JOIN courses c ON sm.course_id = c.id
    LEFT JOIN batches b ON sm.batch_id = b.id
    WHERE 1=1
  `;
    const params = [];
    if (course_id) {
        query += ` AND sm.course_id = ?`;
        params.push(course_id);
    }
    if (batch_id) {
        query += ` AND (sm.batch_id IS NULL OR sm.batch_id = ?)`;
        params.push(batch_id);
    }
    if (material_type) {
        query += ` AND sm.material_type = ?`;
        params.push(material_type);
    }
    query += ` ORDER BY sm.created_at DESC`;
    const materials = db_js_1.db.prepare(query).all(...params);
    res.json(materials);
};
exports.getStudyMaterials = getStudyMaterials;
const createStudyMaterial = (req, res) => {
    const { title, description, course_id, batch_id, material_type, file_url } = req.body;
    if (!title || !course_id || !material_type || !file_url) {
        return res.status(400).json({ message: 'Title, course, material type, and file/link are required' });
    }
    const result = db_js_1.db.prepare(`
    INSERT INTO study_materials (title, description, course_id, batch_id, material_type, file_url)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(title, description || '', course_id, batch_id || null, material_type, file_url);
    res.status(201).json({ message: 'Study material added successfully', id: result.lastInsertRowid });
};
exports.createStudyMaterial = createStudyMaterial;
const deleteStudyMaterial = (req, res) => {
    const { id } = req.params;
    db_js_1.db.prepare(`DELETE FROM study_materials WHERE id = ?`).run(id);
    res.json({ message: 'Material deleted successfully' });
};
exports.deleteStudyMaterial = deleteStudyMaterial;
