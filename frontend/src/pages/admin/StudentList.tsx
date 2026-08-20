import React, { useState, useEffect } from 'react';
import {
  Users,
  Search,
  Filter,
  PlusCircle,
  Eye,
  Edit2,
  Trash2,
  CheckCircle,
  XCircle,
  IndianRupee,
  FileSpreadsheet,
} from 'lucide-react';
import { Student, Course, Batch, FeePayment } from '../../types';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { AddEditStudentModal } from './AddEditStudentModal';
import { StudentProfileView } from './StudentProfileView';

interface StudentListProps {
  selectedStudentIdForProfile?: number | null;
  onClearSelectedStudentProfile?: () => void;
  onPrintReceipt?: (receipt: FeePayment) => void;
}

export const StudentList: React.FC<StudentListProps> = ({
  selectedStudentIdForProfile,
  onClearSelectedStudentProfile,
  onPrintReceipt,
}) => {
  const { showToast } = useToast();
  const [students, setStudents] = useState<Student[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);

  // Search and Filter states
  const [search, setSearch] = useState('');
  const [courseFilter, setCourseFilter] = useState('');
  const [batchFilter, setBatchFilter] = useState('');
  const [feeStatusFilter, setFeeStatusFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [viewingStudentId, setViewingStudentId] = useState<number | null>(null);

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const [cList, bList] = await Promise.all([api.getCourses(), api.getBatches()]);
      setCourses(cList);
      setBatches(bList);
      await fetchStudents();
    } catch (err: any) {
      showToast('Failed to load students data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchStudents = async () => {
    try {
      const params: Record<string, string> = {};
      if (search) params.search = search;
      if (courseFilter) params.course_id = courseFilter;
      if (batchFilter) params.batch_id = batchFilter;
      if (feeStatusFilter) params.fees_status = feeStatusFilter;
      if (statusFilter) params.status = statusFilter;

      const data = await api.getStudents(params);
      setStudents(data);
    } catch (err: any) {
      showToast('Failed to filter students', 'error');
    }
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    fetchStudents();
  }, [search, courseFilter, batchFilter, feeStatusFilter, statusFilter]);

  useEffect(() => {
    if (selectedStudentIdForProfile) {
      setViewingStudentId(selectedStudentIdForProfile);
    }
  }, [selectedStudentIdForProfile]);

  const handleDelete = async (id: number, name: string) => {
    if (window.confirm(`Are you sure you want to deactivate/delete student ${name}?`)) {
      try {
        await api.deleteStudent(id);
        showToast(`Student ${name} deactivated successfully`, 'info');
        fetchStudents();
      } catch (err: any) {
        showToast('Failed to delete student', 'error');
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-blue-600 uppercase tracking-widest mb-1">
            <Users className="w-4 h-4" />
            Student Directory
          </div>
          <h1 className="text-xl font-black text-slate-900">Enrolled Students ({students.length})</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage student admissions, batch allocations, fee balances, and profiles.
          </p>
        </div>

        <button
          onClick={() => {
            setEditingStudent(null);
            setShowAddModal(true);
          }}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition-all shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          + Add Student
        </button>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search Name, ID, Mobile..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:border-blue-600 outline-hidden"
          />
        </div>

        {/* Course Filter */}
        <select
          value={courseFilter}
          onChange={(e) => setCourseFilter(e.target.value)}
          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:border-blue-600 outline-hidden"
        >
          <option value="">All Courses</option>
          {courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        {/* Batch Filter */}
        <select
          value={batchFilter}
          onChange={(e) => setBatchFilter(e.target.value)}
          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:border-blue-600 outline-hidden"
        >
          <option value="">All Batches</option>
          {batches.map((b) => (
            <option key={b.id} value={b.id}>
              {b.batch_name}
            </option>
          ))}
        </select>

        {/* Fees Status Filter */}
        <select
          value={feeStatusFilter}
          onChange={(e) => setFeeStatusFilter(e.target.value)}
          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:border-blue-600 outline-hidden"
        >
          <option value="">All Fees Status</option>
          <option value="paid">Fully Paid</option>
          <option value="pending">Pending Dues</option>
        </select>

        {/* Student Status Filter */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:border-blue-600 outline-hidden"
        >
          <option value="">All Account Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="graduated">Graduated</option>
        </select>
      </div>

      {/* Students Data Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs text-slate-500 font-medium">
            Fetching student directory...
          </div>
        ) : students.length === 0 ? (
          <div className="p-12 text-center">
            <Users className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-bold text-slate-700">No students found</p>
            <p className="text-xs text-slate-500 mt-1">
              Try adjusting your search query or filters.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-bold uppercase tracking-wider">
                  <th className="p-4">Student ID</th>
                  <th className="p-4">Student Name</th>
                  <th className="p-4">Mobile</th>
                  <th className="p-4">Course</th>
                  <th className="p-4">Batch</th>
                  <th className="p-4">Fees Status</th>
                  <th className="p-4">Attendance</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {students.map((st) => (
                  <tr key={st.id} className="hover:bg-blue-50/40 transition-colors">
                    <td className="p-4 font-mono font-bold text-blue-600">{st.student_id}</td>
                    <td className="p-4 font-bold text-slate-900">
                      <button
                        onClick={() => setViewingStudentId(st.id)}
                        className="hover:text-blue-600 text-left"
                      >
                        {st.full_name}
                      </button>
                    </td>
                    <td className="p-4 text-slate-600">{st.mobile}</td>
                    <td className="p-4 text-slate-800 font-semibold">{st.course_name}</td>
                    <td className="p-4 text-slate-600">{st.batch_name}</td>
                    <td className="p-4">
                      {st.pending_fees <= 0 ? (
                        <span className="px-2.5 py-0.5 rounded-full font-extrabold text-[10px] bg-emerald-100 text-emerald-800 border border-emerald-200">
                          Paid
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full font-extrabold text-[10px] bg-amber-100 text-amber-800 border border-amber-200">
                          Due ₹{st.pending_fees.toLocaleString('en-IN')}
                        </span>
                      )}
                    </td>
                    <td className="p-4 font-bold text-slate-700">
                      {st.attendance_percentage !== undefined ? `${st.attendance_percentage}%` : 'N/A'}
                    </td>
                    <td className="p-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-extrabold text-[10px] uppercase ${
                          st.status === 'active'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {st.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => setViewingStudentId(st.id)}
                          title="View Profile"
                          className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-100 transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            setEditingStudent(st);
                            setShowAddModal(true);
                          }}
                          title="Edit Student"
                          className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-600 hover:bg-emerald-100 transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(st.id, st.full_name)}
                          title="Deactivate Student"
                          className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-100 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Student Modal */}
      {showAddModal && (
        <AddEditStudentModal
          student={editingStudent}
          courses={courses}
          batches={batches}
          onClose={() => setShowAddModal(false)}
          onSuccess={() => {
            setShowAddModal(false);
            fetchStudents();
          }}
        />
      )}

      {/* View Student Profile Modal */}
      {viewingStudentId && (
        <StudentProfileView
          studentId={viewingStudentId}
          onClose={() => {
            setViewingStudentId(null);
            if (onClearSelectedStudentProfile) onClearSelectedStudentProfile();
          }}
          onPrintReceipt={onPrintReceipt}
        />
      )}
    </div>
  );
};
