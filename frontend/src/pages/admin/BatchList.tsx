import React, { useState, useEffect } from 'react';
import { Layers, PlusCircle, Edit2, Trash2, Clock, Users, Calendar } from 'lucide-react';
import { Batch, Course } from '../../types';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export const BatchList: React.FC = () => {
  const { showToast } = useToast();
  const [batches, setBatches] = useState<Batch[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingBatch, setEditingBatch] = useState<Batch | null>(null);

  const [formData, setFormData] = useState({
    batch_name: '',
    course_id: 1,
    start_date: new Date().toISOString().split('T')[0],
    end_date: '',
    timing: '09:00 AM - 11:00 AM',
    days: 'Monday - Saturday',
    max_students: 40,
    status: 'active',
  });

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const [bList, cList] = await Promise.all([api.getBatches(), api.getCourses()]);
      setBatches(bList);
      setCourses(cList);
      if (cList.length > 0) setFormData((prev) => ({ ...prev, course_id: cList[0].id }));
    } catch (err: any) {
      showToast('Failed to load batches data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  const handleOpenAdd = () => {
    setEditingBatch(null);
    setFormData({
      batch_name: '',
      course_id: courses[0]?.id || 1,
      start_date: new Date().toISOString().split('T')[0],
      end_date: '',
      timing: '09:00 AM - 11:00 AM',
      days: 'Monday - Saturday',
      max_students: 40,
      status: 'active',
    });
    setShowModal(true);
  };

  const handleOpenEdit = (b: Batch) => {
    setEditingBatch(b);
    setFormData({
      batch_name: b.batch_name,
      course_id: b.course_id,
      start_date: b.start_date,
      end_date: b.end_date || '',
      timing: b.timing,
      days: b.days,
      max_students: b.max_students,
      status: b.status,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingBatch) {
        await api.updateBatch(editingBatch.id, formData as any);
        showToast('Batch updated successfully', 'success');
      } else {
        await api.createBatch(formData as any);
        showToast('New batch created successfully', 'success');
      }
      setShowModal(false);
      const bList = await api.getBatches();
      setBatches(bList);
    } catch (err: any) {
      showToast(err.message || 'Failed to save batch', 'error');
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (window.confirm(`Delete batch '${name}'?`)) {
      try {
        await api.deleteBatch(id);
        showToast(`Batch ${name} deleted`, 'info');
        const bList = await api.getBatches();
        setBatches(bList);
      } catch (err: any) {
        showToast(err.message || 'Cannot delete batch', 'error');
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-blue-600 uppercase tracking-widest mb-1">
            <Layers className="w-4 h-4" />
            Academy Batches
          </div>
          <h1 className="text-xl font-black text-slate-900">Batch Scheduling</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage class timings, start dates, and student enrolment caps for Yeola batches.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition-all shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          + Create Batch
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {batches.map((b) => (
          <div key={b.id} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-blue-100 text-blue-800">
                  {b.course_name}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleOpenEdit(b)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(b.id, b.batch_name)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <h3 className="font-extrabold text-slate-900 text-base mt-2">{b.batch_name}</h3>
              <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span className="font-semibold">{b.timing}</span> ({b.days})
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>Start: {b.start_date}</span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-slate-600 font-medium">
                <Users className="w-4 h-4 text-blue-600" />
                <span>
                  <strong>{b.enrolled_students || 0}</strong> / {b.max_students} Students
                </span>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-emerald-50 text-emerald-700">
                {b.status}
              </span>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full border border-slate-200">
            <h3 className="text-base font-bold text-slate-900 mb-4">
              {editingBatch ? 'Edit Batch' : 'Create New Batch'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Batch Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. MPSC Morning Batch 01"
                  value={formData.batch_name}
                  onChange={(e) => setFormData({ ...formData, batch_name: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium outline-hidden"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Course Stream *</label>
                <select
                  value={formData.course_id}
                  onChange={(e) => setFormData({ ...formData, course_id: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium outline-hidden"
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Timing *</label>
                  <input
                    type="text"
                    required
                    placeholder="09:00 AM - 11:00 AM"
                    value={formData.timing}
                    onChange={(e) => setFormData({ ...formData, timing: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Class Days *</label>
                  <input
                    type="text"
                    required
                    placeholder="Mon - Sat"
                    value={formData.days}
                    onChange={(e) => setFormData({ ...formData, days: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Start Date *</label>
                  <input
                    type="date"
                    required
                    value={formData.start_date}
                    onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Max Students</label>
                  <input
                    type="number"
                    value={formData.max_students}
                    onChange={(e) => setFormData({ ...formData, max_students: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium outline-hidden"
                  />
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
                  Save Batch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
