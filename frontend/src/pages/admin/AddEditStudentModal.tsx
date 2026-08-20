import React, { useState, useEffect } from 'react';
import { X, UserPlus, Save, CheckCircle } from 'lucide-react';
import { Course, Batch, Student } from '../../types';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

interface AddEditStudentModalProps {
  student: Student | null;
  courses: Course[];
  batches: Batch[];
  onClose: () => void;
  onSuccess: () => void;
}

export const AddEditStudentModal: React.FC<AddEditStudentModalProps> = ({
  student,
  courses,
  batches,
  onClose,
  onSuccess,
}) => {
  const { showToast } = useToast();
  const isEditing = !!student;

  const [formData, setFormData] = useState({
    full_name: '',
    dob: '',
    gender: 'Male',
    mobile: '',
    email: '',
    address: '',
    city: 'Yeola',
    parent_name: '',
    parent_mobile: '',
    student_id: '',
    course_id: courses[0]?.id || 1,
    batch_id: batches[0]?.id || 1,
    admission_date: new Date().toISOString().split('T')[0],
    previous_education: '',
    password: 'student123',
    total_fees: courses[0]?.fees || 15000,
    paid_fees: 0,
    status: 'active',
  });

  const [filteredBatches, setFilteredBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (student) {
      setFormData({
        full_name: student.full_name || '',
        dob: student.dob || '',
        gender: student.gender || 'Male',
        mobile: student.mobile || '',
        email: student.email || '',
        address: student.address || '',
        city: student.city || 'Yeola',
        parent_name: student.parent_name || '',
        parent_mobile: student.parent_mobile || '',
        student_id: student.student_id || '',
        course_id: student.course_id,
        batch_id: student.batch_id,
        admission_date: student.admission_date || new Date().toISOString().split('T')[0],
        previous_education: student.previous_education || '',
        password: '',
        total_fees: student.total_fees,
        paid_fees: student.paid_fees,
        status: student.status || 'active',
      });
    } else {
      // Auto-generate next Student ID e.g. SCA011
      const nextId = `SCA${Math.floor(100 + Math.random() * 900)}`;
      setFormData((prev) => ({ ...prev, student_id: nextId }));
    }
  }, [student]);

  // Update batches & default fees when course changes
  useEffect(() => {
    const selectedCourse = courses.find((c) => c.id === Number(formData.course_id));
    if (selectedCourse && !isEditing) {
      setFormData((prev) => ({ ...prev, total_fees: selectedCourse.fees }));
    }
    const matchingBatches = batches.filter((b) => b.course_id === Number(formData.course_id));
    setFilteredBatches(matchingBatches);
    if (matchingBatches.length > 0 && !matchingBatches.some((b) => b.id === Number(formData.batch_id))) {
      setFormData((prev) => ({ ...prev, batch_id: matchingBatches[0].id }));
    }
  }, [formData.course_id, courses, batches]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isEditing && student) {
        await api.updateStudent(student.id, formData as any);
        showToast('Student profile updated successfully', 'success');
      } else {
        await api.createStudent(formData as any);
        showToast(`Student ${formData.full_name} (${formData.student_id}) admitted & account created!`, 'success');
      }
      onSuccess();
    } catch (err: any) {
      showToast(err.message || 'Operation failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const pendingAmount = Math.max(0, Number(formData.total_fees) - Number(formData.paid_fees));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-3xl shadow-2xl max-w-3xl w-full overflow-hidden border border-slate-200 flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="bg-slate-900 px-6 py-4 flex items-center justify-between text-white">
          <div className="flex items-center gap-2 font-bold text-sm">
            <UserPlus className="w-5 h-5 text-blue-400" />
            <span>{isEditing ? 'Edit Student Details' : 'New Admission — Add Student'}</span>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Section 1: Personal Information */}
          <div>
            <h4 className="text-xs font-extrabold uppercase text-blue-600 tracking-wider mb-3 pb-1 border-b border-slate-200">
              1. Personal Information
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Aarav Shinde"
                  value={formData.full_name}
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:border-blue-600 outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Mobile Number *</label>
                <input
                  type="text"
                  required
                  placeholder="10-digit mobile"
                  value={formData.mobile}
                  onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:border-blue-600 outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
                <input
                  type="email"
                  placeholder="student@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:border-blue-600 outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Date of Birth</label>
                <input
                  type="date"
                  value={formData.dob}
                  onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:border-blue-600 outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Gender</label>
                <select
                  value={formData.gender}
                  onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:border-blue-600 outline-hidden"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">City</label>
                <input
                  type="text"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:border-blue-600 outline-hidden"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="block text-xs font-bold text-slate-700 mb-1">Residential Address</label>
                <input
                  type="text"
                  placeholder="Street / Colony / Landmark, Yeola"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:border-blue-600 outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Parent / Guardian Name</label>
                <input
                  type="text"
                  placeholder="Parent full name"
                  value={formData.parent_name}
                  onChange={(e) => setFormData({ ...formData, parent_name: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:border-blue-600 outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Parent Mobile Number</label>
                <input
                  type="text"
                  placeholder="Parent phone"
                  value={formData.parent_mobile}
                  onChange={(e) => setFormData({ ...formData, parent_mobile: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:border-blue-600 outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Previous Education</label>
                <input
                  type="text"
                  placeholder="e.g. B.Sc, B.A, 12th Pass"
                  value={formData.previous_education}
                  onChange={(e) => setFormData({ ...formData, previous_education: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:border-blue-600 outline-hidden"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Academic Allocation */}
          <div>
            <h4 className="text-xs font-extrabold uppercase text-blue-600 tracking-wider mb-3 pb-1 border-b border-slate-200">
              2. Academic Course & Batch Allocation
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Student ID / Code *</label>
                <input
                  type="text"
                  required
                  readOnly={isEditing}
                  value={formData.student_id}
                  onChange={(e) => setFormData({ ...formData, student_id: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-xl text-xs font-mono font-bold text-blue-600 outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Course Stream *</label>
                <select
                  value={formData.course_id}
                  onChange={(e) => setFormData({ ...formData, course_id: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:border-blue-600 outline-hidden"
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} (₹{c.fees})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Batch *</label>
                <select
                  value={formData.batch_id}
                  onChange={(e) => setFormData({ ...formData, batch_id: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:border-blue-600 outline-hidden"
                >
                  {filteredBatches.length > 0 ? (
                    filteredBatches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.batch_name} ({b.timing})
                      </option>
                    ))
                  ) : (
                    <option value="">No batches found for course</option>
                  )}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Admission Date</label>
                <input
                  type="date"
                  value={formData.admission_date}
                  onChange={(e) => setFormData({ ...formData, admission_date: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:border-blue-600 outline-hidden"
                />
              </div>

              {!isEditing && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Login Password *</label>
                  <input
                    type="text"
                    required
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:bg-white focus:border-blue-600 outline-hidden"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Account Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:border-blue-600 outline-hidden"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="graduated">Graduated</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 3: Fee Setup */}
          <div>
            <h4 className="text-xs font-extrabold uppercase text-blue-600 tracking-wider mb-3 pb-1 border-b border-slate-200">
              3. Fee Setup & Initial Payment
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Total Course Fee (₹)</label>
                <input
                  type="number"
                  value={formData.total_fees}
                  onChange={(e) => setFormData({ ...formData, total_fees: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 outline-hidden"
                />
              </div>

              {!isEditing && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Initial Amount Paid (₹)</label>
                  <input
                    type="number"
                    value={formData.paid_fees}
                    onChange={(e) => setFormData({ ...formData, paid_fees: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-emerald-600 outline-hidden"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Remaining Pending Fee</label>
                <div className="px-3 py-2 bg-rose-50 border border-rose-200 rounded-xl text-xs font-black text-rose-600">
                  ₹{pendingAmount.toLocaleString('en-IN')}
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md transition-all"
            >
              <Save className="w-4 h-4" />
              <span>{loading ? 'Saving Student...' : isEditing ? 'Save Changes' : 'Admit Student'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
