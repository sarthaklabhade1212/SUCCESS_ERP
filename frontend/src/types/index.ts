export type UserRole = 'admin' | 'student';

export interface User {
  id: number;
  username: string;
  role: UserRole;
  name: string;
  email?: string;
  studentId?: string;
  avatar_url?: string;
}

export interface Student {
  id: number;
  student_id: string;
  user_id: number;
  full_name: string;
  dob?: string;
  gender?: string;
  mobile: string;
  email?: string;
  address?: string;
  city?: string;
  parent_name?: string;
  parent_mobile?: string;
  course_id: number;
  batch_id: number;
  course_name?: string;
  batch_name?: string;
  admission_date: string;
  previous_education?: string;
  total_fees: number;
  paid_fees: number;
  pending_fees: number;
  status: 'active' | 'inactive' | 'graduated';
  attendance_percentage?: number;
}

export interface Course {
  id: number;
  name: string;
  description?: string;
  duration: string;
  fees: number;
  status: 'active' | 'inactive';
  enrolled_students?: number;
  total_batches?: number;
}

export interface Batch {
  id: number;
  batch_name: string;
  course_id: number;
  course_name?: string;
  start_date: string;
  end_date?: string;
  timing: string;
  days: string;
  max_students: number;
  status: 'active' | 'completed' | 'upcoming';
  enrolled_students?: number;
}

export interface AttendanceRecord {
  id?: number;
  student_id: number;
  code?: string;
  full_name?: string;
  mobile?: string;
  date?: string;
  status: 'present' | 'absent';
  remarks?: string;
}

export interface FeePayment {
  id: number;
  receipt_no: string;
  student_id: number;
  student_code?: string;
  student_name?: string;
  course_name?: string;
  batch_name?: string;
  amount: number;
  payment_date: string;
  payment_mode: 'Cash' | 'UPI' | 'Cheque' | 'Online';
  remarks?: string;
  total_fees?: number;
  paid_fees?: number;
  pending_fees?: number;
}

export interface Exam {
  id: number;
  title: string;
  course_id: number;
  batch_id: number;
  course_name?: string;
  batch_name?: string;
  subject: string;
  exam_date: string;
  total_marks: number;
  graded_students_count?: number;
  average_score?: number;
}

export interface ExamResult {
  id: number;
  exam_id: number;
  student_id: number;
  marks_obtained: number;
  percentage: number;
  remarks?: string;
  exam_title?: string;
  subject?: string;
  total_marks?: number;
  exam_date?: string;
}

export interface StudyMaterial {
  id: number;
  title: string;
  description?: string;
  course_id: number;
  batch_id?: number;
  course_name?: string;
  batch_name?: string;
  material_type: 'PDF Notes' | 'Document' | 'Video Link' | 'YouTube Link' | 'Resource';
  file_url: string;
  created_at: string;
}

export interface Announcement {
  id: number;
  title: string;
  message: string;
  target_course_id?: number;
  target_batch_id?: number;
  course_name?: string;
  batch_name?: string;
  priority: 'Normal' | 'High' | 'Urgent';
  date: string;
}
