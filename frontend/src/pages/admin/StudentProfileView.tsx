import React, { useState, useEffect } from 'react';
import {
  X,
  User,
  CalendarCheck,
  IndianRupee,
  GraduationCap,
  FileText,
  Phone,
  Mail,
  MapPin,
  Clock,
  CheckCircle,
  XCircle,
  FileDown,
  Printer,
} from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { FeePayment } from '../../types';

interface StudentProfileViewProps {
  studentId: number;
  onClose: () => void;
  onPrintReceipt?: (receipt: FeePayment) => void;
}

export const StudentProfileView: React.FC<StudentProfileViewProps> = ({
  studentId,
  onClose,
  onPrintReceipt,
}) => {
  const { showToast } = useToast();
  const [profileData, setProfileData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'attendance' | 'fees' | 'exams' | 'materials'>('overview');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await api.getStudentById(studentId);
        setProfileData(data);
      } catch (err: any) {
        showToast('Failed to load student profile details', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [studentId]);

  if (loading || !profileData) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
        <div className="bg-white rounded-3xl p-8 max-w-sm w-full text-center font-semibold text-slate-600">
          Loading Student Profile...
        </div>
      </div>
    );
  }

  const { student, attendance, payments, exams, materials } = profileData;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full overflow-hidden border border-slate-200 flex flex-col max-h-[92vh]">
        {/* Header Profile Banner */}
        <div className="bg-slate-900 text-white p-6 relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-xl bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 text-white font-black text-2xl flex items-center justify-center shadow-lg border-2 border-white/20 shrink-0">
              {student.full_name.charAt(0)}
            </div>

            <div className="text-center sm:text-left flex-1">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <h2 className="text-xl font-black text-white">{student.full_name}</h2>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-blue-500/20 text-blue-300 border border-blue-400/30">
                  {student.student_id}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                    student.status === 'active'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                      : 'bg-rose-500/20 text-rose-300 border border-rose-400/30'
                  }`}
                >
                  {student.status}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs text-slate-300 mt-2">
                <span className="font-semibold text-blue-400">{student.course_name}</span>
                <span>•</span>
                <span>Batch: {student.batch_name}</span>
                <span>•</span>
                <span>Admitted: {student.admission_date}</span>
              </div>
            </div>
          </div>

          {/* Profile Navigation Tabs */}
          <div className="flex overflow-x-auto gap-2 mt-6 pt-4 border-t border-slate-800 text-xs">
            {[
              { id: 'overview', label: 'Overview', icon: User },
              { id: 'attendance', label: `Attendance (${attendance.percentage}%)`, icon: CalendarCheck },
              { id: 'fees', label: 'Fees & Receipts', icon: IndianRupee },
              { id: 'exams', label: 'Exams & Results', icon: GraduationCap },
              { id: 'materials', label: 'Study Material', icon: FileText },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold transition-all whitespace-nowrap ${
                    active
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Contents */}
        <div className="p-6 overflow-y-auto flex-1 bg-slate-50">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
                <h4 className="text-xs font-extrabold uppercase text-slate-400 tracking-wider">
                  Personal & Contact Details
                </h4>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">Mobile Number:</span>
                    <span className="font-bold text-slate-800">{student.mobile}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">Email Address:</span>
                    <span className="font-medium text-slate-800">{student.email || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">Date of Birth:</span>
                    <span className="font-medium text-slate-800">{student.dob || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">Gender:</span>
                    <span className="font-medium text-slate-800">{student.gender}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">City / Location:</span>
                    <span className="font-semibold text-slate-800">{student.city}</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-500">Address:</span>
                    <span className="font-medium text-slate-800">{student.address || 'N/A'}</span>
                  </div>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
                <h4 className="text-xs font-extrabold uppercase text-slate-400 tracking-wider">
                  Academic & Parent Information
                </h4>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">Parent Name:</span>
                    <span className="font-bold text-slate-800">{student.parent_name || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">Parent Mobile:</span>
                    <span className="font-bold text-slate-800">{student.parent_mobile || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">Previous Education:</span>
                    <span className="font-medium text-slate-800">{student.previous_education || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">Username:</span>
                    <span className="font-mono font-bold text-blue-600">{student.username}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: ATTENDANCE */}
          {activeTab === 'attendance' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-2xl border border-slate-200 text-center">
                  <span className="text-xs font-semibold text-slate-500 block">Total Classes</span>
                  <span className="text-2xl font-black text-slate-900 mt-1 block">{attendance.totalClasses}</span>
                </div>
                <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-200 text-center">
                  <span className="text-xs font-semibold text-emerald-700 block">Present</span>
                  <span className="text-2xl font-black text-emerald-800 mt-1 block">{attendance.presentCount}</span>
                </div>
                <div className="bg-rose-50 p-4 rounded-2xl border border-rose-200 text-center">
                  <span className="text-xs font-semibold text-rose-700 block">Absent</span>
                  <span className="text-2xl font-black text-rose-800 mt-1 block">{attendance.absentCount}</span>
                </div>
                <div className="bg-blue-50 p-4 rounded-2xl border border-blue-200 text-center">
                  <span className="text-xs font-semibold text-blue-700 block">Attendance Rate</span>
                  <span className="text-2xl font-black text-blue-900 mt-1 block">{attendance.percentage}%</span>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200">
                <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider mb-3">
                  Attendance Log History
                </h4>
                <div className="divide-y divide-slate-100 max-h-60 overflow-y-auto">
                  {attendance.records.map((rec: any, idx: number) => (
                    <div key={idx} className="py-2.5 flex items-center justify-between text-xs">
                      <span className="font-mono font-bold text-slate-700">{rec.date}</span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-bold uppercase text-[10px] ${
                          rec.status === 'present'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {rec.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: FEES */}
          {activeTab === 'fees' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white p-4 rounded-2xl border border-slate-200">
                  <span className="text-xs text-slate-500 font-semibold">Total Course Fees</span>
                  <p className="text-xl font-black text-slate-900 mt-1">₹{student.total_fees.toLocaleString('en-IN')}</p>
                </div>
                <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-200">
                  <span className="text-xs text-emerald-700 font-semibold">Total Amount Paid</span>
                  <p className="text-xl font-black text-emerald-800 mt-1">₹{student.paid_fees.toLocaleString('en-IN')}</p>
                </div>
                <div className="bg-rose-50 p-4 rounded-2xl border border-rose-200">
                  <span className="text-xs text-rose-700 font-semibold">Pending Amount</span>
                  <p className="text-xl font-black text-rose-800 mt-1">₹{student.pending_fees.toLocaleString('en-IN')}</p>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200">
                <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider mb-3">
                  Payment Transactions Ledger
                </h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-semibold">
                        <th className="p-3">Receipt No</th>
                        <th className="p-3">Date</th>
                        <th className="p-3">Amount</th>
                        <th className="p-3">Mode</th>
                        <th className="p-3">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {payments.map((p: any) => (
                        <tr key={p.id} className="hover:bg-slate-50">
                          <td className="p-3 font-mono font-bold text-blue-600">{p.receipt_no}</td>
                          <td className="p-3 font-medium text-slate-700">{p.payment_date}</td>
                          <td className="p-3 font-bold text-emerald-700">₹{p.amount.toLocaleString('en-IN')}</td>
                          <td className="p-3 font-medium text-slate-600">{p.payment_mode}</td>
                          <td className="p-3">
                            {onPrintReceipt && (
                              <button
                                onClick={() => onPrintReceipt(p)}
                                className="px-2.5 py-1 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg font-bold text-[10px] flex items-center gap-1"
                              >
                                <Printer className="w-3 h-3" /> Receipt
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: EXAMS */}
          {activeTab === 'exams' && (
            <div className="bg-white p-5 rounded-2xl border border-slate-200">
              <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider mb-3">
                Test Results & Scores
              </h4>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-semibold">
                      <th className="p-3">Test Title</th>
                      <th className="p-3">Subject</th>
                      <th className="p-3">Date</th>
                      <th className="p-3">Marks</th>
                      <th className="p-3">Percentage</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {exams.map((ex: any) => (
                      <tr key={ex.id} className="hover:bg-slate-50">
                        <td className="p-3 font-bold text-slate-800">{ex.exam_title}</td>
                        <td className="p-3 text-slate-600">{ex.subject}</td>
                        <td className="p-3 text-slate-500 font-mono">{ex.exam_date}</td>
                        <td className="p-3 font-bold text-slate-900">
                          {ex.marks_obtained} / {ex.total_marks}
                        </td>
                        <td className="p-3">
                          <span className="px-2 py-0.5 rounded-full font-bold bg-blue-100 text-blue-800 text-[10px]">
                            {ex.percentage}%
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 5: MATERIALS */}
          {activeTab === 'materials' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {materials.map((m: any) => (
                <div key={m.id} className="bg-white p-4 rounded-2xl border border-slate-200 flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                      {m.material_type}
                    </span>
                    <h5 className="font-bold text-slate-800 text-xs mt-1.5">{m.title}</h5>
                    <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">{m.description}</p>
                  </div>
                  <a
                    href={m.file_url}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-blue-600 hover:text-white transition-colors shrink-0"
                  >
                    <FileDown className="w-4 h-4" />
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
