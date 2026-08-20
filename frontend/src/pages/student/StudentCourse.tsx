import React, { useState, useEffect } from 'react';
import { BookOpen, Clock, Calendar, ShieldCheck } from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export const StudentCourse: React.FC = () => {
  const { showToast } = useToast();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const res = await api.getStudentDashboard();
        setData(res);
      } catch (err: any) {
        showToast('Failed to load course details', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchCourse();
  }, []);

  if (loading || !data) {
    return <div className="p-8 text-center text-xs text-slate-500 font-medium">Loading Course Info...</div>;
  }

  const { student, metrics } = data;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xs space-y-4">
        <span className="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase bg-blue-100 text-blue-800">
          Enrolled Course & Batch
        </span>
        <h1 className="text-2xl font-black text-slate-900">{metrics.courseName}</h1>
        <p className="text-xs text-slate-600 leading-relaxed">
          Comprehensive curriculum designed for competitive exams at Success Career Academy, Yeola.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-100 text-xs">
          <div className="bg-slate-50 p-4 rounded-2xl">
            <span className="text-[10px] font-bold text-slate-400 uppercase block">Batch Name</span>
            <span className="font-extrabold text-slate-900 text-sm mt-0.5 block">{metrics.batchName}</span>
          </div>
          <div className="bg-slate-50 p-4 rounded-2xl">
            <span className="text-[10px] font-bold text-slate-400 uppercase block">Admission Date</span>
            <span className="font-bold text-slate-800 text-xs mt-0.5 block">{student.admission_date}</span>
          </div>
          <div className="bg-emerald-50 p-4 rounded-2xl">
            <span className="text-[10px] font-bold text-emerald-700 uppercase block">Enrolment Status</span>
            <span className="font-bold text-emerald-800 text-xs mt-0.5 block uppercase">Active Enrolled</span>
          </div>
        </div>
      </div>
    </div>
  );
};
