import React, { useState, useEffect } from 'react';
import { Megaphone, Bell } from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export const StudentAnnouncements: React.FC = () => {
  const { showToast } = useToast();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnnouncements = async () => {
      try {
        const res = await api.getStudentDashboard();
        setData(res);
      } catch (err: any) {
        showToast('Failed to load announcements', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchAnnouncements();
  }, []);

  if (loading || !data) {
    return <div className="p-8 text-center text-xs text-slate-500 font-medium">Loading Notices...</div>;
  }

  const { announcements } = data;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
        <div>
          <h1 className="text-xl font-black text-slate-900">Academy Notices & Broadcasts</h1>
          <p className="text-xs text-slate-500 mt-0.5">Important updates regarding classes, tests, and events.</p>
        </div>
      </div>

      <div className="space-y-4">
        {announcements.map((a: any) => (
          <div key={a.id} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-2">
            <div className="flex items-center justify-between">
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                  a.priority === 'Urgent' ? 'bg-rose-100 text-rose-800' : 'bg-blue-100 text-blue-800'
                }`}
              >
                {a.priority} Notice
              </span>
              <span className="text-[11px] font-mono text-slate-400 font-bold">{a.date}</span>
            </div>

            <h3 className="font-extrabold text-slate-900 text-base">{a.title}</h3>
            <p className="text-xs text-slate-600 leading-relaxed">{a.message}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
