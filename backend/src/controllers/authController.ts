import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db } from '../config/db.js';
import { JWT_SECRET, AuthRequest } from '../middleware/authMiddleware.js';

export const login = (req: Request, res: Response) => {
  const { username, password, role } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: 'Username/Student ID and Password are required' });
  }

  const user = db.prepare(`SELECT * FROM users WHERE username = ?`).get(username.trim()) as any;

  if (!user) {
    return res.status(401).json({ message: 'Invalid credentials. User not found.' });
  }

  // Strict role check if specified
  if (role && user.role !== role) {
    return res.status(403).json({ message: `This account is registered as ${user.role.toUpperCase()}, not ${role.toUpperCase()}.` });
  }

  const validPassword = bcrypt.compareSync(password, user.password_hash);
  if (!validPassword) {
    return res.status(401).json({ message: 'Invalid password' });
  }

  let studentId = null;
  if (user.role === 'student') {
    const student = db.prepare(`SELECT student_id FROM students WHERE user_id = ?`).get(user.id) as any;
    if (student) {
      studentId = student.student_id;
    }
  }

  const token = jwt.sign(
    {
      id: user.id,
      username: user.username,
      role: user.role,
      name: user.name,
      student_id: studentId,
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );

  return res.json({
    token,
    user: {
      id: user.id,
      username: user.username,
      role: user.role,
      name: user.name,
      email: user.email,
      studentId,
    },
  });
};

export const getMe = (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ message: 'Not authenticated' });

  const user = db.prepare(`SELECT id, username, role, name, email, avatar_url FROM users WHERE id = ?`).get(req.user.id) as any;
  if (!user) return res.status(404).json({ message: 'User not found' });

  let studentDetails = null;
  if (user.role === 'student') {
    studentDetails = db.prepare(`
      SELECT s.*, c.name as course_name, b.batch_name
      FROM students s
      JOIN courses c ON s.course_id = c.id
      JOIN batches b ON s.batch_id = b.id
      WHERE s.user_id = ?
    `).get(user.id);
  }

  res.json({
    user,
    studentDetails,
  });
};

export const changePassword = (req: AuthRequest, res: Response) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ message: 'Current password and new password are required' });
  }

  const user = db.prepare(`SELECT * FROM users WHERE id = ?`).get(req.user!.id) as any;
  if (!user || !bcrypt.compareSync(currentPassword, user.password_hash)) {
    return res.status(400).json({ message: 'Incorrect current password' });
  }

  const newHash = bcrypt.hashSync(newPassword, 10);
  db.prepare(`UPDATE users SET password_hash = ? WHERE id = ?`).run(newHash, user.id);

  res.json({ message: 'Password updated successfully' });
};
