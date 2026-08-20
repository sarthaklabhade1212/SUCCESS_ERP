import React, { useState, useEffect } from 'react';
import { GraduationCap, Award } from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export const StudentExams: React.FC = () => {
  const { showToast } = useToast();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchExams = async () => {
      try {
        const meRes = await api.getMe();
        if (meRes.studentDetails) {
          const profile = await api.getStudentById(meRes.studentDetails.id);
          setData(profile);
        }
      } catch (err: any) {
        showToast('Failed to load exam results', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchExams();
  }, []);

  if (loading || !data) {
    return <div className="p-8 text-center text-xs text-slate-500 font-medium">Loading Exam Results...</div>;
  }

  const { exams } = data;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
        <div>
          <h1 className="text-xl font-black text-slate-900">Exams & Scorecards</h1>
          <p className="text-xs text-slate-500 mt-0.5">Your official marks breakdown for batch tests.</p>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden p-6">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-bold uppercase">
                <th className="p-3">Test Title</th>
                <th className="p-3">Subject</th>
                <th className="p-3">Exam Date</th>
                <th className="p-3">Marks Obtained</th>
                <th className="p-3">Percentage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {exams.map((ex: any) => (
                <tr key={ex.id} className="hover:bg-slate-50">
                  <td className="p-3 font-bold text-slate-900">{ex.exam_title}</td>
                  <td className="p-3 text-slate-600">{ex.subject}</td>
                  <td className="p-3 text-slate-500 font-mono">{ex.exam_date}</td>
                  <td className="p-3 font-bold text-slate-900">
                    {ex.marks_obtained} / {ex.total_marks}
                  </td>
                  <td className="p-3">
                    <span className="px-2.5 py-0.5 rounded-full font-extrabold bg-emerald-100 text-emerald-800 text-[10px]">
                      {ex.percentage}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
