"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authController_js_1 = require("../controllers/authController.js");
const studentController_js_1 = require("../controllers/studentController.js");
const courseController_js_1 = require("../controllers/courseController.js");
const batchController_js_1 = require("../controllers/batchController.js");
const attendanceController_js_1 = require("../controllers/attendanceController.js");
const feeController_js_1 = require("../controllers/feeController.js");
const examController_js_1 = require("../controllers/examController.js");
const materialController_js_1 = require("../controllers/materialController.js");
const announcementController_js_1 = require("../controllers/announcementController.js");
const dashboardController_js_1 = require("../controllers/dashboardController.js");
const reportController_js_1 = require("../controllers/reportController.js");
const authMiddleware_js_1 = require("../middleware/authMiddleware.js");
const router = (0, express_1.Router)();
// Public / Auth routes
router.post('/auth/login', authController_js_1.login);
router.get('/auth/me', authMiddleware_js_1.authenticateToken, authController_js_1.getMe);
router.post('/auth/change-password', authMiddleware_js_1.authenticateToken, authController_js_1.changePassword);
// Admin Dashboard & Reports
router.get('/admin/dashboard', authMiddleware_js_1.authenticateToken, (0, authMiddleware_js_1.requireRole)('admin'), dashboardController_js_1.getAdminDashboardData);
router.get('/admin/reports', authMiddleware_js_1.authenticateToken, (0, authMiddleware_js_1.requireRole)('admin'), reportController_js_1.getReportsData);
// Student Dashboard (Student Role)
router.get('/student/dashboard', authMiddleware_js_1.authenticateToken, (0, authMiddleware_js_1.requireRole)('student'), dashboardController_js_1.getStudentDashboardData);
// Students CRUD
router.get('/students', authMiddleware_js_1.authenticateToken, studentController_js_1.getStudents);
router.get('/students/:id', authMiddleware_js_1.authenticateToken, studentController_js_1.getStudentById);
router.post('/students', authMiddleware_js_1.authenticateToken, (0, authMiddleware_js_1.requireRole)('admin'), studentController_js_1.createStudent);
router.put('/students/:id', authMiddleware_js_1.authenticateToken, (0, authMiddleware_js_1.requireRole)('admin'), studentController_js_1.updateStudent);
router.delete('/students/:id', authMiddleware_js_1.authenticateToken, (0, authMiddleware_js_1.requireRole)('admin'), studentController_js_1.deleteStudent);
// Courses CRUD
router.get('/courses', authMiddleware_js_1.authenticateToken, courseController_js_1.getCourses);
router.post('/courses', authMiddleware_js_1.authenticateToken, (0, authMiddleware_js_1.requireRole)('admin'), courseController_js_1.createCourse);
router.put('/courses/:id', authMiddleware_js_1.authenticateToken, (0, authMiddleware_js_1.requireRole)('admin'), courseController_js_1.updateCourse);
router.delete('/courses/:id', authMiddleware_js_1.authenticateToken, (0, authMiddleware_js_1.requireRole)('admin'), courseController_js_1.deleteCourse);
// Batches CRUD
router.get('/batches', authMiddleware_js_1.authenticateToken, batchController_js_1.getBatches);
router.post('/batches', authMiddleware_js_1.authenticateToken, (0, authMiddleware_js_1.requireRole)('admin'), batchController_js_1.createBatch);
router.put('/batches/:id', authMiddleware_js_1.authenticateToken, (0, authMiddleware_js_1.requireRole)('admin'), batchController_js_1.updateBatch);
router.delete('/batches/:id', authMiddleware_js_1.authenticateToken, (0, authMiddleware_js_1.requireRole)('admin'), batchController_js_1.deleteBatch);
// Attendance
router.get('/attendance/batch', authMiddleware_js_1.authenticateToken, attendanceController_js_1.getBatchAttendanceForDate);
router.post('/attendance/batch', authMiddleware_js_1.authenticateToken, (0, authMiddleware_js_1.requireRole)('admin'), attendanceController_js_1.saveBatchAttendance);
router.get('/attendance/history', authMiddleware_js_1.authenticateToken, attendanceController_js_1.getAttendanceHistory);
// Fees & Payments
router.get('/fees/overview', authMiddleware_js_1.authenticateToken, (0, authMiddleware_js_1.requireRole)('admin'), feeController_js_1.getFeesOverview);
router.post('/fees/pay', authMiddleware_js_1.authenticateToken, (0, authMiddleware_js_1.requireRole)('admin'), feeController_js_1.recordFeePayment);
router.get('/fees/receipt/:receipt_no', authMiddleware_js_1.authenticateToken, feeController_js_1.getReceiptDetails);
// Exams & Results
router.get('/exams', authMiddleware_js_1.authenticateToken, examController_js_1.getExams);
router.post('/exams', authMiddleware_js_1.authenticateToken, (0, authMiddleware_js_1.requireRole)('admin'), examController_js_1.createExam);
router.get('/exams/:exam_id/gradebook', authMiddleware_js_1.authenticateToken, (0, authMiddleware_js_1.requireRole)('admin'), examController_js_1.getExamGradebook);
router.post('/exams/gradebook', authMiddleware_js_1.authenticateToken, (0, authMiddleware_js_1.requireRole)('admin'), examController_js_1.saveExamResults);
// Study Materials
router.get('/materials', authMiddleware_js_1.authenticateToken, materialController_js_1.getStudyMaterials);
router.post('/materials', authMiddleware_js_1.authenticateToken, (0, authMiddleware_js_1.requireRole)('admin'), materialController_js_1.createStudyMaterial);
router.delete('/materials/:id', authMiddleware_js_1.authenticateToken, (0, authMiddleware_js_1.requireRole)('admin'), materialController_js_1.deleteStudyMaterial);
// Announcements
router.get('/announcements', authMiddleware_js_1.authenticateToken, announcementController_js_1.getAnnouncements);
router.post('/announcements', authMiddleware_js_1.authenticateToken, (0, authMiddleware_js_1.requireRole)('admin'), announcementController_js_1.createAnnouncement);
router.delete('/announcements/:id', authMiddleware_js_1.authenticateToken, (0, authMiddleware_js_1.requireRole)('admin'), announcementController_js_1.deleteAnnouncement);
exports.default = router;
