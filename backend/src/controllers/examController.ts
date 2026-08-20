import { Response } from 'express';
import { db } from '../config/db.js';
import { AuthRequest } from '../middleware/authMiddleware.js';

export const getExams = (req: AuthRequest, res: Response) => {
  const { course_id, batch_id } = req.query;
  let query = `
    SELECT e.*, c.name as course_name, b.batch_name,
      (SELECT COUNT(*) FROM exam_results er WHERE er.exam_id = e.id) as graded_students_count,
      (SELECT ROUND(AVG(er.percentage), 1) FROM exam_results er WHERE er.exam_id = e.id) as average_score
    FROM exams e
    JOIN courses c ON e.course_id = c.id
    JOIN batches b ON e.batch_id = b.id
    WHERE 1=1
  `;
  const params: any[] = [];

  if (course_id) {
    query += ` AND e.course_id = ?`;
    params.push(course_id);
  }
  if (batch_id) {
    query += ` AND e.batch_id = ?`;
    params.push(batch_id);
  }

  query += ` ORDER BY e.exam_date DESC`;

  const exams = db.prepare(query).all(...params);
  res.json(exams);
};

export const createExam = (req: AuthRequest, res: Response) => {
  const { title, course_id, batch_id, subject, exam_date, total_marks } = req.body;
  if (!title || !course_id || !batch_id || !subject || !exam_date || !total_marks) {
    return res.status(400).json({ message: 'All exam details are required' });
  }

  const result = db.prepare(`
    INSERT INTO exams (title, course_id, batch_id, subject, exam_date, total_marks)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(title, course_id, batch_id, subject, exam_date, Number(total_marks));

  res.status(201).json({ message: 'Exam created successfully', id: result.lastInsertRowid });
};

export const getExamGradebook = (req: AuthRequest, res: Response) => {
  const { exam_id } = req.params;

  const exam = db.prepare(`
    SELECT e.*, c.name as course_name, b.batch_name
    FROM exams e
    JOIN courses c ON e.course_id = c.id
    JOIN batches b ON e.batch_id = b.id
    WHERE e.id = ?
  `).get(exam_id) as any;

  if (!exam) {
    return res.status(404).json({ message: 'Exam not found' });
  }

  const students = db.prepare(`
    SELECT 
      s.id as student_id,
      s.student_id as student_code,
      s.full_name,
      er.marks_obtained,
      er.percentage,
      er.remarks
    FROM students s
    LEFT JOIN exam_results er ON s.id = er.student_id AND er.exam_id = ?
    WHERE s.batch_id = ? AND s.status = 'active'
    ORDER BY s.student_id ASC
  `).all(exam_id, exam.batch_id);

  res.json({ exam, students });
};

export const saveExamResults = (req: AuthRequest, res: Response) => {
  const { exam_id, results } = req.body; // results: Array<{ student_id: number, marks_obtained: number, remarks?: string }>

  if (!exam_id || !Array.isArray(results)) {
    return res.status(400).json({ message: 'exam_id and results array required' });
  }

  const exam = db.prepare(`SELECT total_marks FROM exams WHERE id = ?`).get(exam_id) as any;
  if (!exam) {
    return res.status(404).json({ message: 'Exam not found' });
  }

  const totalMarks = exam.total_marks;

  const upsertStmt = db.prepare(`
    INSERT INTO exam_results (exam_id, student_id, marks_obtained, percentage, remarks)
    VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(exam_id, student_id) DO UPDATE SET
      marks_obtained = excluded.marks_obtained,
      percentage = excluded.percentage,
      remarks = excluded.remarks
  `);

  const saveTx = db.transaction(() => {
    for (const item of results) {
      const marks = Number(item.marks_obtained || 0);
      const percentage = Number(((marks / totalMarks) * 100).toFixed(1));
      upsertStmt.run(exam_id, item.student_id, marks, percentage, item.remarks || null);
    }
  });

  try {
    saveTx();
    res.json({ message: `Saved scores for ${results.length} students` });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to save exam scores' });
  }
};
