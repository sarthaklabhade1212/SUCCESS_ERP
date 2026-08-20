import React, { useState, useEffect } from 'react';
import { UserCheck, Phone, Mail, MapPin, Calendar, Award, BookOpen } from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export const StudentProfile: React.FC = () => {
  const { showToast } = useToast();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMe = async () => {
      try {
        const res = await api.getMe();
        setProfile(res.studentDetails);
      } catch (err: any) {
        showToast('Failed to load profile', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchMe();
  }, []);

  if (loading || !profile) {
    return <div className="p-8 text-center text-xs text-slate-500 font-medium">Loading My Profile...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
        <div className="w-24 h-24 rounded-3xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-black text-3xl flex items-center justify-center shadow-lg border-4 border-white shrink-0">
          {profile.full_name.charAt(0)}
        </div>
        <div className="flex-1">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <h1 className="text-2xl font-black text-slate-900">{profile.full_name}</h1>
            <span className="px-3 py-0.5 rounded-full font-mono font-bold text-xs bg-blue-100 text-blue-800">
              {profile.student_id}
            </span>
          </div>
          <p className="text-xs text-blue-600 font-bold mt-1">{profile.course_name} • Batch: {profile.batch_name}</p>
          <p className="text-xs text-slate-500 mt-1">Admitted on: {profile.admission_date}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3">
          <h3 className="font-extrabold uppercase tracking-wider text-slate-400 text-[11px]">Personal Details</h3>
          <div className="space-y-2">
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500">Mobile Phone:</span>
              <span className="font-bold text-slate-800">{profile.mobile}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500">Email Address:</span>
              <span className="font-medium text-slate-800">{profile.email || 'N/A'}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500">Date of Birth:</span>
              <span className="font-medium text-slate-800">{profile.dob || 'N/A'}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500">Gender:</span>
              <span className="font-medium text-slate-800">{profile.gender}</span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="text-slate-500">City / Location:</span>
              <span className="font-bold text-slate-800">{profile.city}</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3">
          <h3 className="font-extrabold uppercase tracking-wider text-slate-400 text-[11px]">Academic & Guardian Info</h3>
          <div className="space-y-2">
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500">Parent / Guardian:</span>
              <span className="font-bold text-slate-800">{profile.parent_name || 'N/A'}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500">Parent Mobile:</span>
              <span className="font-bold text-slate-800">{profile.parent_mobile || 'N/A'}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500">Previous Qualification:</span>
              <span className="font-medium text-slate-800">{profile.previous_education || 'N/A'}</span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="text-slate-500">Account Status:</span>
              <span className="font-bold text-emerald-600 uppercase">{profile.status}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
