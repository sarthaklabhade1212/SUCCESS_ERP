import React, { useState, useEffect } from 'react';
import { FileText, PlusCircle, Trash2, ExternalLink, Download } from 'lucide-react';
import { StudyMaterial, Course, Batch } from '../../types';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export const StudyMaterialsManager: React.FC = () => {
  const { showToast } = useToast();
  const [materials, setMaterials] = useState<StudyMaterial[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    course_id: 1,
    batch_id: '',
    material_type: 'PDF Notes' as StudyMaterial['material_type'],
    file_url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [mList, cList, bList] = await Promise.all([api.getMaterials(), api.getCourses(), api.getBatches()]);
      setMaterials(mList);
      setCourses(cList);
      setBatches(bList);
      if (cList.length > 0) setForm((prev) => ({ ...prev, course_id: cList[0].id }));
    } catch (err: any) {
      showToast('Failed to load study materials', 'error');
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
      await api.createMaterial({
        ...form,
        course_id: Number(form.course_id),
        batch_id: form.batch_id ? Number(form.batch_id) : undefined,
      });
      showToast('Study material published successfully', 'success');
      setShowModal(false);
      fetchData();
    } catch (err: any) {
      showToast(err.message || 'Failed to publish material', 'error');
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Delete this study material?')) {
      try {
        await api.deleteMaterial(id);
        showToast('Material removed', 'info');
        fetchData();
      } catch (err: any) {
        showToast('Failed to delete material', 'error');
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-blue-600 uppercase tracking-widest mb-1">
            <FileText className="w-4 h-4" />
            Repository
          </div>
          <h1 className="text-xl font-black text-slate-900">Study Materials & Resources</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Upload PDF notes, reference documents, video lectures, and syllabus links for students.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition-all shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          + Add Study Material
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {materials.map((m) => (
          <div key={m.id} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-blue-100 text-blue-800">
                  {m.material_type}
                </span>
                <button
                  onClick={() => handleDelete(m.id)}
                  className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <h3 className="font-extrabold text-slate-900 text-sm mt-2">{m.title}</h3>
              <p className="text-xs text-slate-500 mt-1 line-clamp-2">{m.description}</p>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-[11px] font-semibold text-slate-600">{m.course_name}</span>
              <a
                href={m.file_url}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-100 font-bold text-[11px] flex items-center gap-1 transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" /> Open Resource
              </a>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full border border-slate-200">
            <h3 className="text-base font-bold text-slate-900 mb-4">Add Study Material</h3>
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Indian Constitution & Polity Notes PDF"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium outline-hidden"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={2}
                  placeholder="Short description of topics covered..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Course *</label>
                  <select
                    value={form.course_id}
                    onChange={(e) => setForm({ ...form, course_id: Number(e.target.value) })}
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
                  <label className="block font-bold text-slate-700 mb-1">Material Type *</label>
                  <select
                    value={form.material_type}
                    onChange={(e) => setForm({ ...form, material_type: e.target.value as any })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium outline-hidden"
                  >
                    <option value="PDF Notes">PDF Notes</option>
                    <option value="Document">Document</option>
                    <option value="Video Link">Video Link</option>
                    <option value="YouTube Link">YouTube Link</option>
                    <option value="Resource">Resource</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">File URL / Video Link *</label>
                <input
                  type="url"
                  required
                  placeholder="https://..."
                  value={form.file_url}
                  onChange={(e) => setForm({ ...form, file_url: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium outline-hidden"
                />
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
                  Publish Material
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
