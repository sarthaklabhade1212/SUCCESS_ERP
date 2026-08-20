import React, { useState, useEffect } from 'react';
import { CalendarCheck, CheckCircle2, XCircle } from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export const StudentAttendance: React.FC = () => {
  const { showToast } = useToast();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAttendance = async () => {
      try {
        const meRes = await api.getMe();
        if (meRes.studentDetails) {
          const profile = await api.getStudentById(meRes.studentDetails.id);
          setData(profile.attendance);
        }
      } catch (err: any) {
        showToast('Failed to load attendance', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchAttendance();
  }, []);

  if (loading || !data) {
    return <div className="p-8 text-center text-xs text-slate-500 font-medium">Loading Attendance History...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
        <div>
          <h1 className="text-xl font-black text-slate-900">My Attendance Overview</h1>
          <p className="text-xs text-slate-500 mt-0.5">Live percentage calculation based on batch roll calls.</p>
        </div>
        <div className="text-right">
          <span className="text-2xl font-black text-blue-600 block">{data.percentage}%</span>
          <span className="text-[10px] text-slate-400 font-bold uppercase">Attendance Rate</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 text-center">
        <div className="bg-white p-4 rounded-2xl border border-slate-200">
          <span className="text-xs text-slate-500 font-semibold">Total Classes</span>
          <span className="text-xl font-black text-slate-900 mt-1 block">{data.totalClasses}</span>
        </div>
        <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-200">
          <span className="text-xs text-emerald-700 font-semibold">Present</span>
          <span className="text-xl font-black text-emerald-800 mt-1 block">{data.presentCount}</span>
        </div>
        <div className="bg-rose-50 p-4 rounded-2xl border border-rose-200">
          <span className="text-xs text-rose-700 font-semibold">Absent</span>
          <span className="text-xl font-black text-rose-800 mt-1 block">{data.absentCount}</span>
        </div>
      </div>

      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
        <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider mb-4">Date-wise Attendance Log</h3>
        <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
          {data.records.map((r: any, idx: number) => (
            <div key={idx} className="py-3 flex items-center justify-between text-xs">
              <span className="font-mono font-bold text-slate-800">{r.date}</span>
              <span
                className={`px-3 py-1 rounded-full font-bold text-[10px] uppercase ${
                  r.status === 'present' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                }`}
              >
                {r.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
