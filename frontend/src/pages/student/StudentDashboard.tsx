import React, { useState, useEffect } from 'react';
import {
  CalendarCheck,
  IndianRupee,
  GraduationCap,
  BookOpen,
  Clock,
  FileText,
  Megaphone,
  CheckCircle,
  FileDown,
  Printer,
} from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { FeePayment } from '../../types';

interface StudentDashboardProps {
  onNavigate: (tab: string) => void;
  onPrintReceipt?: (receipt: FeePayment) => void;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({ onNavigate, onPrintReceipt }) => {
  const { showToast } = useToast();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.getStudentDashboard();
        setData(res);
      } catch (err: any) {
        showToast('Failed to load student dashboard', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading || !data) {
    return <div className="p-8 text-center text-xs text-slate-500 font-medium">Loading Student Portal...</div>;
  }

  const { student, metrics, upcomingTests, recentResults, studyMaterials, announcements, attendanceChart } = data;

  return (
    <div className="space-y-6">
      {/* Personalized Welcome Header */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white p-6 sm:p-8 rounded-3xl shadow-xl relative overflow-hidden">
        <div className="relative z-10">
          <span className="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase bg-blue-500/20 text-blue-300 border border-blue-400/30">
            Student Portal • {student.student_id}
          </span>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight mt-2">
            Welcome, {student.full_name} 👋
          </h1>
          <p className="text-xs text-slate-300 mt-1">
            Enrolled in <strong className="text-blue-300">{metrics.courseName}</strong> • Batch: <strong className="text-blue-300">{metrics.batchName}</strong>
          </p>
        </div>
      </div>

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Attendance Card */}
        <div
          onClick={() => onNavigate('attendance')}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">Attendance</span>
            <div className="p-2 rounded-xl bg-teal-50 text-teal-600">
              <CalendarCheck className="w-5 h-5" />
            </div>
          </div>
          <h3 className="text-2xl font-black text-slate-900 mt-2">{metrics.attendancePct}%</h3>
          <p className="text-[11px] text-slate-400 font-medium mt-1">Overall presence percentage</p>
        </div>

        {/* Fees Status Card */}
        <div
          onClick={() => onNavigate('fees')}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">Fees Paid Status</span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
              <IndianRupee className="w-5 h-5" />
            </div>
          </div>
          <h3 className="text-xl font-black text-slate-900 mt-2">
            ₹{metrics.paidFees.toLocaleString('en-IN')} / ₹{metrics.totalFees.toLocaleString('en-IN')}
          </h3>
          <p className="text-[11px] font-semibold text-rose-600 mt-1">
            {metrics.pendingFees > 0 ? `Pending Due: ₹${metrics.pendingFees.toLocaleString('en-IN')}` : 'Fees Fully Paid'}
          </p>
        </div>

        {/* Average Score Card */}
        <div
          onClick={() => onNavigate('exams')}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">Average Exam Score</span>
            <div className="p-2 rounded-xl bg-purple-50 text-purple-600">
              <GraduationCap className="w-5 h-5" />
            </div>
          </div>
          <h3 className="text-2xl font-black text-slate-900 mt-2">{metrics.averageScore}%</h3>
          <p className="text-[11px] text-slate-400 font-medium mt-1">Across all batch mock tests</p>
        </div>

        {/* Batch Info Card */}
        <div
          onClick={() => onNavigate('course')}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">Current Batch</span>
            <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
              <BookOpen className="w-5 h-5" />
            </div>
          </div>
          <h3 className="text-base font-extrabold text-slate-900 mt-2 line-clamp-1">{metrics.batchName}</h3>
          <p className="text-[11px] text-blue-600 font-semibold mt-1">{metrics.courseName}</p>
        </div>
      </div>

      {/* Grid: Upcoming Tests & Recent Exam Results */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Tests */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-600" />
              <h3 className="font-bold text-slate-900 text-sm">Upcoming Scheduled Tests</h3>
            </div>
            <button onClick={() => onNavigate('exams')} className="text-xs font-bold text-blue-600 hover:underline">
              View All
            </button>
          </div>

          {upcomingTests.length === 0 ? (
            <p className="text-xs text-slate-500">No upcoming tests scheduled for your batch right now.</p>
          ) : (
            <div className="space-y-3">
              {upcomingTests.map((t: any, idx: number) => (
                <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs">
                  <div>
                    <h4 className="font-bold text-slate-800">{t.title}</h4>
                    <p className="text-slate-500 mt-0.5">Subject: {t.subject}</p>
                  </div>
                  <div className="text-right">
                    <span className="font-mono font-bold text-blue-600 block">{t.exam_date}</span>
                    <span className="text-[10px] text-slate-400">{t.total_marks} Marks</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Results */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-emerald-600" />
              <h3 className="font-bold text-slate-900 text-sm">Recent Exam Scorecard</h3>
            </div>
            <button onClick={() => onNavigate('exams')} className="text-xs font-bold text-blue-600 hover:underline">
              Full Scorecard
            </button>
          </div>

          {recentResults.length === 0 ? (
            <p className="text-xs text-slate-500">No recent test results published yet.</p>
          ) : (
            <div className="space-y-3">
              {recentResults.map((r: any, idx: number) => (
                <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs">
                  <div>
                    <h4 className="font-bold text-slate-800">{r.exam_title}</h4>
                    <p className="text-slate-500 mt-0.5">
                      Score: <strong>{r.marks_obtained}</strong> / {r.total_marks}
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full font-black text-xs bg-emerald-100 text-emerald-800 border border-emerald-200">
                    {r.percentage}%
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Grid: Study Material & Announcements */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Study Materials */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-600" />
              <h3 className="font-bold text-slate-900 text-sm">Recently Uploaded Notes & Links</h3>
            </div>
            <button onClick={() => onNavigate('materials')} className="text-xs font-bold text-blue-600 hover:underline">
              All Materials
            </button>
          </div>

          <div className="space-y-3">
            {studyMaterials.map((m: any) => (
              <div key={m.id} className="p-3 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between text-xs">
                <div>
                  <span className="text-[10px] font-bold uppercase text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                    {m.material_type}
                  </span>
                  <h4 className="font-bold text-slate-800 mt-1">{m.title}</h4>
                </div>
                <a
                  href={m.file_url}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition-colors"
                >
                  <FileDown className="w-4 h-4" />
                </a>
              </div>
            ))}
          </div>
        </div>

        {/* Academy Announcements */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-amber-600" />
              <h3 className="font-bold text-slate-900 text-sm">Academy Announcements</h3>
            </div>
            <button onClick={() => onNavigate('announcements')} className="text-xs font-bold text-blue-600 hover:underline">
              View All
            </button>
          </div>

          <div className="space-y-3">
            {announcements.map((a: any) => (
              <div key={a.id} className="p-4 rounded-2xl bg-amber-50/50 border border-amber-200 text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-amber-900">{a.title}</span>
                  <span className="text-[10px] font-mono text-amber-700">{a.date}</span>
                </div>
                <p className="text-slate-600 text-[11px] leading-relaxed">{a.message}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
