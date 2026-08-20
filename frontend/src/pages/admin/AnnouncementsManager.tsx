import React, { useState, useEffect } from 'react';
import { Megaphone, PlusCircle, Trash2, AlertCircle } from 'lucide-react';
import { Announcement, Course, Batch } from '../../types';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export const AnnouncementsManager: React.FC = () => {
  const { showToast } = useToast();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    title: '',
    message: '',
    target_course_id: '',
    target_batch_id: '',
    priority: 'Normal' as Announcement['priority'],
    date: new Date().toISOString().split('T')[0],
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [aList, cList, bList] = await Promise.all([api.getAnnouncements(), api.getCourses(), api.getBatches()]);
      setAnnouncements(aList);
      setCourses(cList);
      setBatches(bList);
    } catch (err: any) {
      showToast('Failed to load announcements', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createAnnouncement({
        ...form,
        target_course_id: form.target_course_id ? Number(form.target_course_id) : undefined,
        target_batch_id: form.target_batch_id ? Number(form.target_batch_id) : undefined,
      });
      showToast('Announcement posted to student dashboards!', 'success');
      setShowModal(false);
      fetchData();
    } catch (err: any) {
      showToast('Failed to post announcement', 'error');
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Delete this announcement?')) {
      try {
        await api.deleteAnnouncement(id);
        showToast('Announcement deleted', 'info');
        fetchData();
      } catch (err: any) {
        showToast('Failed to delete announcement', 'error');
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-blue-600 uppercase tracking-widest mb-1">
            <Megaphone className="w-4 h-4" />
            Academy Broadcasts
          </div>
          <h1 className="text-xl font-black text-slate-900">Announcements & Notices</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Publish notices regarding upcoming tests, holiday schedules, and class updates.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition-all shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          + Post Announcement
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {announcements.map((a) => (
          <div key={a.id} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                  a.priority === 'Urgent'
                    ? 'bg-rose-100 text-rose-800 border border-rose-200'
                    : a.priority === 'High'
                    ? 'bg-amber-100 text-amber-800 border border-amber-200'
                    : 'bg-blue-100 text-blue-800'
                }`}
              >
                {a.priority} Priority
              </span>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono text-slate-400 font-bold">{a.date}</span>
                <button
                  onClick={() => handleDelete(a.id)}
                  className="p-1 text-slate-400 hover:text-rose-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <h3 className="font-extrabold text-slate-900 text-base">{a.title}</h3>
            <p className="text-xs text-slate-600 leading-relaxed">{a.message}</p>

            <div className="pt-2 text-[11px] text-slate-400 font-semibold border-t border-slate-100">
              Target Audience: {a.course_name ? `${a.course_name} students` : 'All Students (Yeola)'}
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full border border-slate-200">
            <h3 className="text-base font-bold text-slate-900 mb-4">Post Announcement</h3>
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sunday Test Schedule Update"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium outline-hidden"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Announcement Message *</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Detailed announcement notice text..."
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Priority</label>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value as any })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium outline-hidden"
                  >
                    <option value="Normal">Normal</option>
                    <option value="High">High</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Target Course</label>
                  <select
                    value={form.target_course_id}
                    onChange={(e) => setForm({ ...form, target_course_id: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium outline-hidden"
                  >
                    <option value="">All Courses</option>
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700"
                >
                  Publish Announcement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
