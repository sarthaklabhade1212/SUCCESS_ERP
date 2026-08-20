import { Response } from 'express';
import { db } from '../config/db.js';
import { AuthRequest } from '../middleware/authMiddleware.js';

export const getBatches = (req: AuthRequest, res: Response) => {
  const { course_id } = req.query;
  let query = `
    SELECT b.*, c.name as course_name,
      (SELECT COUNT(*) FROM students s WHERE s.batch_id = b.id AND s.status = 'active') as enrolled_students
    FROM batches b
    JOIN courses c ON b.course_id = c.id
    WHERE 1=1
  `;
  const params: any[] = [];
  if (course_id) {
    query += ` AND b.course_id = ?`;
    params.push(course_id);
  }
  query += ` ORDER BY b.id DESC`;

  const batches = db.prepare(query).all(...params);
  res.json(batches);
};

export const createBatch = (req: AuthRequest, res: Response) => {
  const { batch_name, course_id, start_date, end_date, timing, days, max_students, status } = req.body;
  if (!batch_name || !course_id || !start_date || !timing || !days) {
    return res.status(400).json({ message: 'Missing required batch fields' });
  }

  const result = db.prepare(`
    INSERT INTO batches (batch_name, course_id, start_date, end_date, timing, days, max_students, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(batch_name, course_id, start_date, end_date || null, timing, days, max_students || 40, status || 'active');

  res.status(201).json({ message: 'Batch created successfully', id: result.lastInsertRowid });
};

export const updateBatch = (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { batch_name, course_id, start_date, end_date, timing, days, max_students, status } = req.body;

  db.prepare(`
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

export const deleteBatch = (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const enrolled = db.prepare(`SELECT COUNT(*) as count FROM students WHERE batch_id = ?`).get(id) as any;
  if (enrolled && enrolled.count > 0) {
    return res.status(400).json({ message: `Cannot delete batch with ${enrolled.count} active students.` });
  }

  db.prepare(`DELETE FROM batches WHERE id = ?`).run(id);
  res.json({ message: 'Batch deleted successfully' });
};
