import { Router } from 'express';
import { login, getMe, changePassword } from '../controllers/authController.js';
import { getStudents, getStudentById, createStudent, updateStudent, deleteStudent } from '../controllers/studentController.js';
import { getCourses, createCourse, updateCourse, deleteCourse } from '../controllers/courseController.js';
import { getBatches, createBatch, updateBatch, deleteBatch } from '../controllers/batchController.js';
import { getBatchAttendanceForDate, saveBatchAttendance, getAttendanceHistory } from '../controllers/attendanceController.js';
import { getFeesOverview, recordFeePayment, getReceiptDetails } from '../controllers/feeController.js';
import { getExams, createExam, getExamGradebook, saveExamResults } from '../controllers/examController.js';
import { getStudyMaterials, createStudyMaterial, deleteStudyMaterial } from '../controllers/materialController.js';
import { getAnnouncements, createAnnouncement, deleteAnnouncement } from '../controllers/announcementController.js';
import { getAdminDashboardData, getStudentDashboardData } from '../controllers/dashboardController.js';
import { getReportsData } from '../controllers/reportController.js';
import { authenticateToken, requireRole } from '../middleware/authMiddleware.js';

const router = Router();

// Public / Auth routes
router.post('/auth/login', login);
router.get('/auth/me', authenticateToken, getMe);
router.post('/auth/change-password', authenticateToken, changePassword);

// Admin Dashboard & Reports
router.get('/admin/dashboard', authenticateToken, requireRole('admin'), getAdminDashboardData);
router.get('/admin/reports', authenticateToken, requireRole('admin'), getReportsData);

// Student Dashboard (Student Role)
router.get('/student/dashboard', authenticateToken, requireRole('student'), getStudentDashboardData);

// Students CRUD
router.get('/students', authenticateToken, getStudents);
router.get('/students/:id', authenticateToken, getStudentById);
router.post('/students', authenticateToken, requireRole('admin'), createStudent);
router.put('/students/:id', authenticateToken, requireRole('admin'), updateStudent);
router.delete('/students/:id', authenticateToken, requireRole('admin'), deleteStudent);

// Courses CRUD
router.get('/courses', authenticateToken, getCourses);
router.post('/courses', authenticateToken, requireRole('admin'), createCourse);
router.put('/courses/:id', authenticateToken, requireRole('admin'), updateCourse);
router.delete('/courses/:id', authenticateToken, requireRole('admin'), deleteCourse);

// Batches CRUD
router.get('/batches', authenticateToken, getBatches);
router.post('/batches', authenticateToken, requireRole('admin'), createBatch);
router.put('/batches/:id', authenticateToken, requireRole('admin'), updateBatch);
router.delete('/batches/:id', authenticateToken, requireRole('admin'), deleteBatch);

// Attendance
router.get('/attendance/batch', authenticateToken, getBatchAttendanceForDate);
router.post('/attendance/batch', authenticateToken, requireRole('admin'), saveBatchAttendance);
router.get('/attendance/history', authenticateToken, getAttendanceHistory);

// Fees & Payments
router.get('/fees/overview', authenticateToken, requireRole('admin'), getFeesOverview);
router.post('/fees/pay', authenticateToken, requireRole('admin'), recordFeePayment);
router.get('/fees/receipt/:receipt_no', authenticateToken, getReceiptDetails);

// Exams & Results
router.get('/exams', authenticateToken, getExams);
router.post('/exams', authenticateToken, requireRole('admin'), createExam);
router.get('/exams/:exam_id/gradebook', authenticateToken, requireRole('admin'), getExamGradebook);
router.post('/exams/gradebook', authenticateToken, requireRole('admin'), saveExamResults);

// Study Materials
router.get('/materials', authenticateToken, getStudyMaterials);
router.post('/materials', authenticateToken, requireRole('admin'), createStudyMaterial);
router.delete('/materials/:id', authenticateToken, requireRole('admin'), deleteStudyMaterial);

// Announcements
router.get('/announcements', authenticateToken, getAnnouncements);
router.post('/announcements', authenticateToken, requireRole('admin'), createAnnouncement);
router.delete('/announcements/:id', authenticateToken, requireRole('admin'), deleteAnnouncement);

export default router;
