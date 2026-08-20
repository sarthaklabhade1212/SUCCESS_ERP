import React, { useState } from 'react';
import { Settings, Save, RefreshCw, ShieldCheck, MapPin, Building2, Phone, Mail } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export const SettingsPage: React.FC = () => {
  const { showToast } = useToast();
  const [academyInfo, setAcademyInfo] = useState({
    name: 'SUCCESS CAREER ACADEMY',
    tagline: 'Yeola | Student Management ERP',
    address: 'Main Road, Yeola, Maharashtra',
    contactMobile: '+91 98230 11223',
    contactEmail: 'contact@successcareer.edu.in',
    directorName: 'Academy Director',
    academicYear: '2026-2027',
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('Academy settings saved successfully', 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-blue-600 uppercase tracking-widest mb-1">
            <Settings className="w-4 h-4" />
            System Administration
          </div>
          <h1 className="text-xl font-black text-slate-900">Academy Profile & Settings</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Configure Success Career Academy Yeola branding, receipt headers, and security rules.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form onSubmit={handleSave} className="lg:col-span-2 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2">
            Academy Visual Identity & Receipts
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Academy Name</label>
              <input
                type="text"
                value={academyInfo.name}
                onChange={(e) => setAcademyInfo({ ...academyInfo, name: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 outline-hidden"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Location Subtitle</label>
              <input
                type="text"
                value={academyInfo.tagline}
                onChange={(e) => setAcademyInfo({ ...academyInfo, tagline: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-blue-600 outline-hidden"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Contact Phone</label>
              <input
                type="text"
                value={academyInfo.contactMobile}
                onChange={(e) => setAcademyInfo({ ...academyInfo, contactMobile: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800 outline-hidden"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Contact Email</label>
              <input
                type="email"
                value={academyInfo.contactEmail}
                onChange={(e) => setAcademyInfo({ ...academyInfo, contactEmail: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800 outline-hidden"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-700 mb-1">Official Address</label>
              <input
                type="text"
                value={academyInfo.address}
                onChange={(e) => setAcademyInfo({ ...academyInfo, address: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-800 outline-hidden"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex justify-end">
            <button
              type="submit"
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md transition-all"
            >
              <Save className="w-4 h-4" /> Save Settings
            </button>
          </div>
        </form>

        <div className="space-y-6">
          {/* Security Box */}
          <div className="bg-slate-900 text-white p-6 rounded-3xl space-y-3">
            <div className="flex items-center gap-2 text-xs font-extrabold text-blue-400 uppercase tracking-widest">
              <ShieldCheck className="w-4 h-4" /> Security & Role Access
            </div>
            <h4 className="font-bold text-sm">Role Based Access Control</h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              Enforces 2 strict user roles: <strong>Admin</strong> and <strong>Student</strong>. Students cannot view or modify any administrative endpoints.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
