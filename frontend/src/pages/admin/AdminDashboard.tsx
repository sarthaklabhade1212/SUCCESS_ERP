import React, { useState, useEffect } from 'react';
import {
  Users,
  UserCheck,
  Layers,
  IndianRupee,
  CalendarCheck,
  GraduationCap,
  TrendingUp,
  ArrowUpRight,
  Clock,
  Megaphone,
  PlusCircle,
  FileSpreadsheet,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  CartesianGrid,
} from 'recharts';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

interface AdminDashboardProps {
  onNavigate: (tab: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigate }) => {
  const { showToast } = useToast();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.getAdminDashboard();
        setData(res);
      } catch (err: any) {
        showToast('Failed to load dashboard statistics', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="p-8 text-center text-slate-500 font-medium">
        Loading Admin Analytics & Metrics...
      </div>
    );
  }

  const { metrics, charts, recentActivities, upcomingSchedule, upcomingAnnouncements } = data;

  const summaryCards = [
    {
      title: 'Total Students',
      value: metrics.totalStudents,
      subtitle: `${metrics.activeStudents} currently active`,
      icon: Users,
      color: 'bg-blue-500',
      textColor: 'text-blue-600',
      bgColor: 'bg-blue-50',
      tab: 'students',
    },
    {
      title: 'Active Batches',
      value: metrics.totalBatches,
      subtitle: 'Running courses in Yeola',
      icon: Layers,
      color: 'bg-indigo-500',
      textColor: 'text-indigo-600',
      bgColor: 'bg-indigo-50',
      tab: 'batches',
    },
    {
      title: 'Fees Collected',
      value: `₹${metrics.collectedFees.toLocaleString('en-IN')}`,
      subtitle: `Total Course Fees: ₹${metrics.totalFees.toLocaleString('en-IN')}`,
      icon: IndianRupee,
      color: 'bg-emerald-500',
      textColor: 'text-emerald-600',
      bgColor: 'bg-emerald-50',
      tab: 'fees',
    },
    {
      title: 'Pending Fees',
      value: `₹${metrics.pendingFees.toLocaleString('en-IN')}`,
      subtitle: 'Outstanding student dues',
      icon: IndianRupee,
      color: 'bg-amber-500',
      textColor: 'text-amber-600',
      bgColor: 'bg-amber-50',
      tab: 'fees',
    },
    {
      title: "Today's Attendance",
      value: `${metrics.todayAttendancePct}%`,
      subtitle: 'Batch presence rate today',
      icon: CalendarCheck,
      color: 'bg-teal-500',
      textColor: 'text-teal-600',
      bgColor: 'bg-teal-50',
      tab: 'attendance',
    },
    {
      title: 'Upcoming Tests',
      value: metrics.upcomingTests,
      subtitle: 'Scheduled mock tests',
      icon: GraduationCap,
      color: 'bg-purple-500',
      textColor: 'text-purple-600',
      bgColor: 'bg-purple-50',
      tab: 'exams',
    },
  ];

  const PIE_COLORS = ['#10b981', '#f59e0b'];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 text-white p-6 rounded-3xl shadow-xl relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center gap-2 text-xs font-bold text-blue-400 uppercase tracking-widest mb-1">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Academy Control Center
          </div>
          <h1 className="text-2xl font-black tracking-tight">
            Success Career Academy ERP
          </h1>
          <p className="text-xs text-slate-300 mt-1 max-w-xl">
            Yeola, Maharashtra • Live operational overview for student management, fees, attendance, and examinations.
          </p>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex items-center gap-2 relative z-10">
          <button
            onClick={() => onNavigate('students')}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            Add Student
          </button>
          <button
            onClick={() => onNavigate('reports')}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs border border-slate-700 transition-all"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Reports
          </button>
        </div>
      </div>

      {/* 6 Summary Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {summaryCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={idx}
              onClick={() => onNavigate(card.tab)}
              className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all cursor-pointer group"
            >
              <div className="flex items-center justify-between">
                <div className={`p-3 rounded-2xl ${card.bgColor} ${card.textColor}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <span className="text-[11px] font-bold text-slate-400 group-hover:text-blue-600 flex items-center gap-0.5">
                  View <ArrowUpRight className="w-3 h-3" />
                </span>
              </div>
              <div className="mt-4">
                <p className="text-xs font-semibold text-slate-500">{card.title}</p>
                <h3 className="text-2xl font-black text-slate-900 mt-1 tracking-tight">
                  {card.value}
                </h3>
                <p className="text-[11px] font-medium text-slate-400 mt-1">{card.subtitle}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Course-wise Students Bar Chart */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Course Enrolments</h3>
              <p className="text-xs text-slate-500">Active students by course stream</p>
            </div>
            <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full">
              Live Data
            </span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.courseWiseStudents}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="course" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }}
                />
                <Bar dataKey="student_count" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Fees Breakdown Donut Chart */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Fees Overview</h3>
              <p className="text-xs text-slate-500">Collected vs Pending Collection</p>
            </div>
          </div>
          <div className="h-56 relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts.feesSummary}
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {charts.feesSummary.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: any) => `₹${Number(value).toLocaleString('en-IN')}`}
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-6 border-t border-slate-100 pt-3 text-xs">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-emerald-500" />
              <span className="font-medium text-slate-600">Collected</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-amber-500" />
              <span className="font-medium text-slate-600">Pending</span>
            </div>
          </div>
        </div>
      </div>

      {/* Attendance Trend & Activity Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Attendance Trend Line Chart */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Attendance Rate Trend</h3>
              <p className="text-xs text-slate-500">Overall batch attendance % across recent dates</p>
            </div>
            <TrendingUp className="w-5 h-5 text-emerald-500" />
          </div>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={charts.attendanceTrend}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} />
                <YAxis domain={[50, 100]} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} />
                <Tooltip
                  formatter={(val: any) => `${val}%`}
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                />
                <Line type="monotone" dataKey="percentage" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Activity Feed */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
          <h3 className="font-bold text-slate-900 text-sm mb-4">Recent Academy Activity</h3>
          <div className="space-y-4">
            {recentActivities.map((act: any, idx: number) => (
              <div key={idx} className="flex items-start gap-3 text-xs border-b border-slate-100 pb-3 last:border-0 last:pb-0">
                <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 font-bold">
                  {idx + 1}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800">{act.title}</span>
                    <span className="text-[10px] text-slate-400">{act.date}</span>
                  </div>
                  <p className="text-slate-500 mt-0.5">{act.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Upcoming Schedule */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-blue-600" />
            <h3 className="font-bold text-slate-900 text-sm">Upcoming Tests & Important Announcements</h3>
          </div>
          <button
            onClick={() => onNavigate('exams')}
            className="text-xs font-bold text-blue-600 hover:underline"
          >
            Manage Exams
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {upcomingSchedule.map((exam: any, idx: number) => (
            <div key={idx} className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase text-blue-600 bg-blue-100 px-2 py-0.5 rounded-full">
                  {exam.course_name}
                </span>
                <h4 className="font-bold text-slate-800 text-xs mt-1">{exam.title}</h4>
                <p className="text-[11px] text-slate-500">Subject: {exam.subject}</p>
              </div>
              <div className="text-right">
                <span className="text-xs font-extrabold text-slate-900 font-mono block">{exam.date}</span>
                <span className="text-[10px] text-slate-500">{exam.batch_name}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
