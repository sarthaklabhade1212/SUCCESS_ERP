"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.changePassword = exports.getMe = exports.login = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const db_js_1 = require("../config/db.js");
const authMiddleware_js_1 = require("../middleware/authMiddleware.js");
const login = (req, res) => {
    const { username, password, role } = req.body;
    if (!username || !password) {
        return res.status(400).json({ message: 'Username/Student ID and Password are required' });
    }
    const user = db_js_1.db.prepare(`SELECT * FROM users WHERE username = ?`).get(username.trim());
    if (!user) {
        return res.status(401).json({ message: 'Invalid credentials. User not found.' });
    }
    // Strict role check if specified
    if (role && user.role !== role) {
        return res.status(403).json({ message: `This account is registered as ${user.role.toUpperCase()}, not ${role.toUpperCase()}.` });
    }
    const validPassword = bcryptjs_1.default.compareSync(password, user.password_hash);
    if (!validPassword) {
        return res.status(401).json({ message: 'Invalid password' });
    }
    let studentId = null;
    if (user.role === 'student') {
        const student = db_js_1.db.prepare(`SELECT student_id FROM students WHERE user_id = ?`).get(user.id);
        if (student) {
            studentId = student.student_id;
        }
    }
    const token = jsonwebtoken_1.default.sign({
        id: user.id,
        username: user.username,
        role: user.role,
        name: user.name,
        student_id: studentId,
    }, authMiddleware_js_1.JWT_SECRET, { expiresIn: '7d' });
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
exports.login = login;
const getMe = (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: 'Not authenticated' });
    const user = db_js_1.db.prepare(`SELECT id, username, role, name, email, avatar_url FROM users WHERE id = ?`).get(req.user.id);
    if (!user)
        return res.status(404).json({ message: 'User not found' });
    let studentDetails = null;
    if (user.role === 'student') {
        studentDetails = db_js_1.db.prepare(`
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
exports.getMe = getMe;
const changePassword = (req, res) => {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
        return res.status(400).json({ message: 'Current password and new password are required' });
    }
    const user = db_js_1.db.prepare(`SELECT * FROM users WHERE id = ?`).get(req.user.id);
    if (!user || !bcryptjs_1.default.compareSync(currentPassword, user.password_hash)) {
        return res.status(400).json({ message: 'Incorrect current password' });
    }
    const newHash = bcryptjs_1.default.hashSync(newPassword, 10);
    db_js_1.db.prepare(`UPDATE users SET password_hash = ? WHERE id = ?`).run(newHash, user.id);
    res.json({ message: 'Password updated successfully' });
};
exports.changePassword = changePassword;
