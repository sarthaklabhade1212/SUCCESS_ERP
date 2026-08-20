import React, { useState, useEffect } from 'react';
import { GraduationCap, PlusCircle, Edit3, Save, CheckCircle, Award } from 'lucide-react';
import { Exam, Course, Batch } from '../../types';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export const ExamManager: React.FC = () => {
  const { showToast } = useToast();
  const [exams, setExams] = useState<Exam[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [examForm, setExamForm] = useState({
    title: '',
    course_id: 1,
    batch_id: 1,
    subject: 'General Studies',
    exam_date: new Date().toISOString().split('T')[0],
    total_marks: 100,
  });

  const [gradebookExam, setGradebookExam] = useState<any>(null);
  const [gradebookStudents, setGradebookStudents] = useState<any[]>([]);
  const [savingGradebook, setSavingGradebook] = useState(false);

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const [eList, cList, bList] = await Promise.all([api.getExams(), api.getCourses(), api.getBatches()]);
      setExams(eList);
      setCourses(cList);
      setBatches(bList);
      if (cList.length > 0) setExamForm((prev) => ({ ...prev, course_id: cList[0].id }));
      if (bList.length > 0) setExamForm((prev) => ({ ...prev, batch_id: bList[0].id }));
    } catch (err: any) {
      showToast('Failed to load exams', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  const handleCreateExam = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createExam(examForm as any);
      showToast('Exam created successfully', 'success');
      setShowCreateModal(false);
      const eList = await api.getExams();
      setExams(eList);
    } catch (err: any) {
      showToast(err.message || 'Failed to create exam', 'error');
    }
  };

  const handleOpenGradebook = async (exam: Exam) => {
    try {
      const res = await api.getExamGradebook(exam.id);
      setGradebookExam(res.exam);
      setGradebookStudents(
        res.students.map((st: any) => ({
          ...st,
          marks_obtained: st.marks_obtained !== null ? st.marks_obtained : 0,
        }))
      );
    } catch (err: any) {
      showToast('Failed to load gradebook', 'error');
    }
  };

  const handleSaveGradebook = async () => {
    if (!gradebookExam) return;
    setSavingGradebook(true);
    try {
      await api.saveExamResults(gradebookExam.id, gradebookStudents);
      showToast(`Exam marks saved for ${gradebookStudents.length} students!`, 'success');
      setGradebookExam(null);
      const eList = await api.getExams();
      setExams(eList);
    } catch (err: any) {
      showToast('Failed to save exam results', 'error');
    } finally {
      setSavingGradebook(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-blue-600 uppercase tracking-widest mb-1">
            <GraduationCap className="w-4 h-4" />
            Exams & Results
          </div>
          <h1 className="text-xl font-black text-slate-900">Exam Management & Gradebook</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Create mock tests, enter student marks, auto-calculate percentages and ranks.
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition-all shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          + Create Exam
        </button>
      </div>

      {/* Exam List Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {exams.map((ex) => (
          <div key={ex.id} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-blue-100 text-blue-800">
                  {ex.course_name}
                </span>
                <span className="text-[10px] font-mono font-bold text-slate-400">{ex.exam_date}</span>
              </div>

              <h3 className="font-extrabold text-slate-900 text-base mt-2">{ex.title}</h3>
              <p className="text-xs text-slate-600 font-semibold mt-1">Subject: {ex.subject}</p>
              <p className="text-xs text-slate-500">Total Marks: {ex.total_marks}</p>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs text-slate-500 font-medium">
                Graded: <strong>{ex.graded_students_count || 0}</strong> students
              </span>
              <button
                onClick={() => handleOpenGradebook(ex)}
                className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow-xs"
              >
                <Edit3 className="w-3.5 h-3.5" /> Enter Marks
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Create Exam Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full border border-slate-200">
            <h3 className="text-base font-bold text-slate-900 mb-4">Create New Test / Exam</h3>
            <form onSubmit={handleCreateExam} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Exam Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. MPSC GS Weekly Mock Test 01"
                  value={examForm.title}
                  onChange={(e) => setExamForm({ ...examForm, title: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Course *</label>
                  <select
                    value={examForm.course_id}
                    onChange={(e) => setExamForm({ ...examForm, course_id: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium outline-hidden"
                  >
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Batch *</label>
                  <select
                    value={examForm.batch_id}
                    onChange={(e) => setExamForm({ ...examForm, batch_id: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium outline-hidden"
                  >
                    {batches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.batch_name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">Subject *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. History & Polity"
                    value={examForm.subject}
                    onChange={(e) => setExamForm({ ...examForm, subject: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Total Marks</label>
                  <input
                    type="number"
                    required
                    value={examForm.total_marks}
                    onChange={(e) => setExamForm({ ...examForm, total_marks: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Exam Date *</label>
                <input
                  type="date"
                  required
                  value={examForm.exam_date}
                  onChange={(e) => setExamForm({ ...examForm, exam_date: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium outline-hidden"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700"
                >
                  Create Exam
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Gradebook Enter Marks Modal */}
      {gradebookExam && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-2xl w-full border border-slate-200 shadow-2xl max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4 mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">{gradebookExam.title}</h3>
                <p className="text-xs text-slate-500">
                  Subject: {gradebookExam.subject} • Total Marks: {gradebookExam.total_marks}
                </p>
              </div>
              <button
                onClick={() => setGradebookExam(null)}
                className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-bold"
              >
                Close
              </button>
            </div>

            <div className="overflow-y-auto flex-1 space-y-3 pr-2">
              {gradebookStudents.map((st, idx) => {
                const pct = Number(((Number(st.marks_obtained || 0) / gradebookExam.total_marks) * 100).toFixed(1));
                return (
                  <div key={st.student_id} className="p-3 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between gap-4 text-xs">
                    <div>
                      <span className="font-mono font-bold text-blue-600">{st.student_code}</span>
                      <h4 className="font-bold text-slate-900">{st.full_name}</h4>
                    </div>

                    <div className="flex items-center gap-3">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400">Marks Obtained</label>
                        <input
                          type="number"
                          max={gradebookExam.total_marks}
                          min={0}
                          value={st.marks_obtained}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setGradebookStudents((prev) =>
                              prev.map((item) =>
                                item.student_id === st.student_id ? { ...item, marks_obtained: val } : item
                              )
                            );
                          }}
                          className="w-24 px-3 py-1.5 bg-white border border-slate-300 rounded-xl font-extrabold text-slate-900 outline-hidden"
                        />
                      </div>
                      <div className="w-20 text-center">
                        <span className="text-[10px] font-bold text-slate-400 block">Score %</span>
                        <span className="font-black text-blue-700 text-sm">{pct}%</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-4 border-t border-slate-200 flex justify-end gap-3">
              <button
                onClick={handleSaveGradebook}
                disabled={savingGradebook}
                className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                {savingGradebook ? 'Saving Scores...' : 'Save & Publish Results'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
