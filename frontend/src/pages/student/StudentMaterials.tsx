import React, { useState, useEffect } from 'react';
import { FileText, Download, ExternalLink } from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export const StudentMaterials: React.FC = () => {
  const { showToast } = useToast();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMaterials = async () => {
      try {
        const meRes = await api.getMe();
        if (meRes.studentDetails) {
          const profile = await api.getStudentById(meRes.studentDetails.id);
          setData(profile);
        }
      } catch (err: any) {
        showToast('Failed to load study materials', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchMaterials();
  }, []);

  if (loading || !data) {
    return <div className="p-8 text-center text-xs text-slate-500 font-medium">Loading Study Materials...</div>;
  }

  const { materials } = data;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
        <div>
          <h1 className="text-xl font-black text-slate-900">Study Material Repository</h1>
          <p className="text-xs text-slate-500 mt-0.5">Assigned PDF notes, documents, and reference lecture links.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {materials.map((m: any) => (
          <div key={m.id} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs flex items-start justify-between gap-4">
            <div>
              <span className="text-[10px] font-extrabold uppercase text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full">
                {m.material_type}
              </span>
              <h3 className="font-bold text-slate-900 text-sm mt-2">{m.title}</h3>
              <p className="text-xs text-slate-500 mt-1 line-clamp-2">{m.description}</p>
            </div>
            <a
              href={m.file_url}
              target="_blank"
              rel="noreferrer"
              className="p-2.5 rounded-2xl bg-blue-600 text-white hover:bg-blue-700 transition-colors shrink-0 shadow-sm"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        ))}
      </div>
    </div>
  );
};
