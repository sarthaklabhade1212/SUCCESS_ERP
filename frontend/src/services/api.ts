import { Student, Course, Batch, FeePayment, Exam, StudyMaterial, Announcement } from '../types';

const API_BASE = '/api';

function getHeaders() {
  const token = localStorage.getItem('sca_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function handleResponse(res: Response) {
  if (res.status === 401) {
    localStorage.removeItem('sca_token');
    localStorage.removeItem('sca_user');
    window.location.href = '/';
    throw new Error('Session expired. Please log in again.');
  }
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'API request failed');
  }
  return data;
}

export const api = {
  // Auth
  login: async (credentials: any) => {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    });
    return handleResponse(res);
  },
  getMe: async () => {
    const res = await fetch(`${API_BASE}/auth/me`, { headers: getHeaders() });
    return handleResponse(res);
  },
  changePassword: async (passwords: any) => {
    const res = await fetch(`${API_BASE}/auth/change-password`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(passwords),
    });
    return handleResponse(res);
  },

  // Dashboards
  getAdminDashboard: async () => {
    const res = await fetch(`${API_BASE}/admin/dashboard`, { headers: getHeaders() });
    return handleResponse(res);
  },
  getStudentDashboard: async () => {
    const res = await fetch(`${API_BASE}/student/dashboard`, { headers: getHeaders() });
    return handleResponse(res);
  },

  // Students
  getStudents: async (params?: Record<string, string>) => {
    const query = params ? '?' + new URLSearchParams(params).toString() : '';
    const res = await fetch(`${API_BASE}/students${query}`, { headers: getHeaders() });
    return handleResponse(res);
  },
  getStudentById: async (id: number) => {
    const res = await fetch(`${API_BASE}/students/${id}`, { headers: getHeaders() });
    return handleResponse(res);
  },
  createStudent: async (studentData: Partial<Student> & { password?: string; paid_fees?: number }) => {
    const res = await fetch(`${API_BASE}/students`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(studentData),
    });
    return handleResponse(res);
  },
  updateStudent: async (id: number, studentData: Partial<Student>) => {
    const res = await fetch(`${API_BASE}/students/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(studentData),
    });
    return handleResponse(res);
  },
  deleteStudent: async (id: number) => {
    const res = await fetch(`${API_BASE}/students/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  // Courses
  getCourses: async () => {
    const res = await fetch(`${API_BASE}/courses`, { headers: getHeaders() });
    return handleResponse(res);
  },
  createCourse: async (course: Partial<Course>) => {
    const res = await fetch(`${API_BASE}/courses`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(course),
    });
    return handleResponse(res);
  },
  updateCourse: async (id: number, course: Partial<Course>) => {
    const res = await fetch(`${API_BASE}/courses/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(course),
    });
    return handleResponse(res);
  },
  deleteCourse: async (id: number) => {
    const res = await fetch(`${API_BASE}/courses/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  // Batches
  getBatches: async (courseId?: number) => {
    const query = courseId ? `?course_id=${courseId}` : '';
    const res = await fetch(`${API_BASE}/batches${query}`, { headers: getHeaders() });
    return handleResponse(res);
  },
  createBatch: async (batch: Partial<Batch>) => {
    const res = await fetch(`${API_BASE}/batches`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(batch),
    });
    return handleResponse(res);
  },
  updateBatch: async (id: number, batch: Partial<Batch>) => {
    const res = await fetch(`${API_BASE}/batches/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(batch),
    });
    return handleResponse(res);
  },
  deleteBatch: async (id: number) => {
    const res = await fetch(`${API_BASE}/batches/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  // Attendance
  getBatchAttendance: async (batchId: number, date: string) => {
    const res = await fetch(`${API_BASE}/attendance/batch?batch_id=${batchId}&date=${date}`, { headers: getHeaders() });
    return handleResponse(res);
  },
  saveBatchAttendance: async (batchId: number, date: string, records: any[]) => {
    const res = await fetch(`${API_BASE}/attendance/batch`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ batch_id: batchId, date, records }),
    });
    return handleResponse(res);
  },
  getAttendanceHistory: async (params?: any) => {
    const query = params ? '?' + new URLSearchParams(params).toString() : '';
    const res = await fetch(`${API_BASE}/attendance/history${query}`, { headers: getHeaders() });
    return handleResponse(res);
  },

  // Fees & Receipts
  getFeesOverview: async () => {
    const res = await fetch(`${API_BASE}/fees/overview`, { headers: getHeaders() });
    return handleResponse(res);
  },
  recordPayment: async (data: { student_id: number; amount: number; payment_mode: string; payment_date?: string; remarks?: string }) => {
    const res = await fetch(`${API_BASE}/fees/pay`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },
  getReceipt: async (receiptNo: string) => {
    const res = await fetch(`${API_BASE}/fees/receipt/${receiptNo}`, { headers: getHeaders() });
    return handleResponse(res);
  },

  // Exams
  getExams: async (params?: any) => {
    const query = params ? '?' + new URLSearchParams(params).toString() : '';
    const res = await fetch(`${API_BASE}/exams${query}`, { headers: getHeaders() });
    return handleResponse(res);
  },
  createExam: async (exam: Partial<Exam>) => {
    const res = await fetch(`${API_BASE}/exams`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(exam),
    });
    return handleResponse(res);
  },
  getExamGradebook: async (examId: number) => {
    const res = await fetch(`${API_BASE}/exams/${examId}/gradebook`, { headers: getHeaders() });
    return handleResponse(res);
  },
  saveExamResults: async (examId: number, results: any[]) => {
    const res = await fetch(`${API_BASE}/exams/gradebook`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ exam_id: examId, results }),
    });
    return handleResponse(res);
  },

  // Study Material
  getMaterials: async (params?: any) => {
    const query = params ? '?' + new URLSearchParams(params).toString() : '';
    const res = await fetch(`${API_BASE}/materials${query}`, { headers: getHeaders() });
    return handleResponse(res);
  },
  createMaterial: async (material: Partial<StudyMaterial>) => {
    const res = await fetch(`${API_BASE}/materials`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(material),
    });
    return handleResponse(res);
  },
  deleteMaterial: async (id: number) => {
    const res = await fetch(`${API_BASE}/materials/${id}`, { method: 'DELETE', headers: getHeaders() });
    return handleResponse(res);
  },

  // Announcements
  getAnnouncements: async (params?: any) => {
    const query = params ? '?' + new URLSearchParams(params).toString() : '';
    const res = await fetch(`${API_BASE}/announcements${query}`, { headers: getHeaders() });
    return handleResponse(res);
  },
  createAnnouncement: async (announcement: Partial<Announcement>) => {
    const res = await fetch(`${API_BASE}/announcements`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(announcement),
    });
    return handleResponse(res);
  },
  deleteAnnouncement: async (id: number) => {
    const res = await fetch(`${API_BASE}/announcements/${id}`, { method: 'DELETE', headers: getHeaders() });
    return handleResponse(res);
  },

  // Reports
  getReports: async (params: any) => {
    const query = '?' + new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE}/admin/reports${query}`, { headers: getHeaders() });
    return handleResponse(res);
  },
};
