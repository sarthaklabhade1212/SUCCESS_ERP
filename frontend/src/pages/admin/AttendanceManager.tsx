import React, { useState, useEffect } from 'react';
import { CalendarCheck, CheckCircle2, XCircle, Save, History, Check } from 'lucide-react';
import { Batch, AttendanceRecord } from '../../types';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export const AttendanceManager: React.FC = () => {
  const { showToast } = useToast();
  const [batches, setBatches] = useState<Batch[]>([]);
  const [selectedBatchId, setSelectedBatchId] = useState<number | ''>('');
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeView, setActiveView] = useState<'mark' | 'history'>('mark');
  const [history, setHistory] = useState<any[]>([]);

  useEffect(() => {
    const fetchBatches = async () => {
      try {
        const bList = await api.getBatches();
        setBatches(bList);
        if (bList.length > 0) setSelectedBatchId(bList[0].id);
      } catch (err: any) {
        showToast('Failed to load batches', 'error');
      }
    };
    fetchBatches();
  }, []);

  useEffect(() => {
    if (selectedBatchId && date && activeView === 'mark') {
      fetchBatchAttendance();
    } else if (activeView === 'history') {
      fetchHistory();
    }
  }, [selectedBatchId, date, activeView]);

  const fetchBatchAttendance = async () => {
    if (!selectedBatchId) return;
    setLoading(true);
    try {
      const data = await api.getBatchAttendance(Number(selectedBatchId), date);
      setRecords(data);
    } catch (err: any) {
      showToast('Failed to load attendance list', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchHistory = async () => {
    try {
      const data = await api.getAttendanceHistory({ batch_id: selectedBatchId });
      setHistory(data);
    } catch (err: any) {
      showToast('Failed to load attendance history', 'error');
    }
  };

  const handleToggleStatus = (studentId: number, newStatus: 'present' | 'absent') => {
    setRecords((prev) =>
      prev.map((r) => (r.student_id === studentId ? { ...r, status: newStatus } : r))
    );
  };

  const handleMarkAllPresent = () => {
    setRecords((prev) => prev.map((r) => ({ ...r, status: 'present' })));
    showToast('All students marked as Present', 'info');
  };

  const handleSave = async () => {
    if (!selectedBatchId || records.length === 0) return;
    setSaving(true);
    try {
      await api.saveBatchAttendance(Number(selectedBatchId), date, records);
      showToast(`Attendance saved successfully for ${records.length} students`, 'success');
    } catch (err: any) {
      showToast('Failed to save attendance', 'error');
    } finally {
      setSaving(false);
    }
  };

  const presentCount = records.filter((r) => r.status === 'present').length;
  const absentCount = records.filter((r) => r.status === 'absent').length;

  return (
    <div className="space-y-6">
      {/* Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-blue-600 uppercase tracking-widest mb-1">
            <CalendarCheck className="w-4 h-4" />
            Attendance System
          </div>
          <h1 className="text-xl font-black text-slate-900">Daily Batch Attendance</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Mark daily attendance for enrolled students. Auto-updates student attendance percentage.
          </p>
        </div>

        <div className="flex bg-slate-100 p-1.5 rounded-2xl border border-slate-200 shrink-0">
          <button
            onClick={() => setActiveView('mark')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeView === 'mark' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Mark Attendance
          </button>
          <button
            onClick={() => setActiveView('history')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeView === 'history' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <History className="w-3.5 h-3.5" /> View History
          </button>
        </div>
      </div>

      {/* Batch & Date Filters */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <div>
            <label className="block text-[10px] font-extrabold uppercase text-slate-400 mb-1">Select Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 outline-hidden"
            />
          </div>

          <div>
            <label className="block text-[10px] font-extrabold uppercase text-slate-400 mb-1">Select Batch</label>
            <select
              value={selectedBatchId}
              onChange={(e) => setSelectedBatchId(Number(e.target.value))}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 outline-hidden min-w-[220px]"
            >
              {batches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.batch_name} ({b.course_name})
                </option>
              ))}
            </select>
          </div>
        </div>

        {activeView === 'mark' && records.length > 0 && (
          <div className="flex items-center gap-3">
            <div className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700">
              Present: <strong className="text-emerald-600">{presentCount}</strong> | Absent:{' '}
              <strong className="text-rose-600">{absentCount}</strong>
            </div>

            <button
              onClick={handleMarkAllPresent}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-100 hover:bg-emerald-200 text-emerald-800 font-extrabold text-xs transition-all border border-emerald-300"
            >
              <Check className="w-4 h-4" /> Mark All Present
            </button>

            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-2 px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition-all"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save Attendance'}
            </button>
          </div>
        )}
      </div>

      {/* VIEW 1: MARK ATTENDANCE */}
      {activeView === 'mark' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-xs text-slate-500 font-medium">Loading batch students...</div>
          ) : records.length === 0 ? (
            <div className="p-12 text-center text-slate-500 text-xs">
              No active students enrolled in this batch.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-bold uppercase tracking-wider">
                    <th className="p-4">Student ID</th>
                    <th className="p-4">Student Name</th>
                    <th className="p-4">Mobile</th>
                    <th className="p-4 text-center">Status Toggle</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {records.map((r) => (
                    <tr key={r.student_id} className="hover:bg-slate-50">
                      <td className="p-4 font-mono font-bold text-blue-600">{r.code}</td>
                      <td className="p-4 font-bold text-slate-900">{r.full_name}</td>
                      <td className="p-4 text-slate-600">{r.mobile}</td>
                      <td className="p-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleToggleStatus(r.student_id, 'present')}
                            className={`px-4 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all ${
                              r.status === 'present'
                                ? 'bg-emerald-600 text-white shadow-xs'
                                : 'bg-slate-100 text-slate-600 hover:bg-emerald-50'
                            }`}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" /> Present
                          </button>
                          <button
                            onClick={() => handleToggleStatus(r.student_id, 'absent')}
                            className={`px-4 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all ${
                              r.status === 'absent'
                                ? 'bg-rose-600 text-white shadow-xs'
                                : 'bg-slate-100 text-slate-600 hover:bg-rose-50'
                            }`}
                          >
                            <XCircle className="w-3.5 h-3.5" /> Absent
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* VIEW 2: HISTORY LOG */}
      {activeView === 'history' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden p-6">
          <h3 className="font-bold text-slate-800 text-sm mb-4">Past Attendance Records</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-bold uppercase">
                  <th className="p-3">Date</th>
                  <th className="p-3">Batch Name</th>
                  <th className="p-3">Course</th>
                  <th className="p-3">Present</th>
                  <th className="p-3">Absent</th>
                  <th className="p-3">Attendance %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {history.map((h, idx) => {
                  const pct = Number(((h.present_count / h.total_students) * 100).toFixed(1));
                  return (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-slate-800">{h.date}</td>
                      <td className="p-3 font-bold text-slate-900">{h.batch_name}</td>
                      <td className="p-3 text-slate-600">{h.course_name}</td>
                      <td className="p-3 font-bold text-emerald-700">{h.present_count}</td>
                      <td className="p-3 font-bold text-rose-700">{h.absent_count}</td>
                      <td className="p-3">
                        <span className="px-2.5 py-0.5 rounded-full font-extrabold bg-blue-100 text-blue-800">
                          {pct}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
