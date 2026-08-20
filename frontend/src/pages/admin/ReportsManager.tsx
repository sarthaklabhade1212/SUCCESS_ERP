import React, { useState, useEffect } from 'react';
import { BarChart3, Download, Printer, Filter, Search, Users, CalendarCheck, IndianRupee, GraduationCap } from 'lucide-react';
import { Course, Batch } from '../../types';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export const ReportsManager: React.FC = () => {
  const { showToast } = useToast();
  const [reportType, setReportType] = useState<'students' | 'attendance' | 'fees' | 'exams'>('students');
  const [courses, setCourses] = useState<Course[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  
  const [courseFilter, setCourseFilter] = useState('');
  const [batchFilter, setBatchFilter] = useState('');
  const [reportData, setReportData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOptions = async () => {
      try {
        const [cList, bList] = await Promise.all([api.getCourses(), api.getBatches()]);
        setCourses(cList);
        setBatches(bList);
      } catch (err: any) {
        console.error(err);
      }
    };
    fetchOptions();
  }, []);

  const fetchReport = async () => {
    setLoading(true);
    try {
      const params: any = { type: reportType };
      if (courseFilter) params.course_id = courseFilter;
      if (batchFilter) params.batch_id = batchFilter;

      const res = await api.getReports(params);
      setReportData(res);
    } catch (err: any) {
      showToast('Failed to load report data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [reportType, courseFilter, batchFilter]);

  const handleExportCSV = () => {
    if (!reportData || !reportData.data || reportData.data.length === 0) {
      showToast('No data available to export', 'error');
      return;
    }

    const items = reportData.data;
    const headers = Object.keys(items[0]).join(',');
    const rows = items.map((row: any) =>
      Object.values(row)
        .map((val) => `"${String(val ?? '').replace(/"/g, '""')}"`)
        .join(',')
    );
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `SCA_${reportType}_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast(`Exported ${reportType} report to CSV`, 'success');
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-blue-600 uppercase tracking-widest mb-1">
            <BarChart3 className="w-4 h-4" />
            Analytics & Auditing
          </div>
          <h1 className="text-xl font-black text-slate-900">Academy Reports & Exports</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Generate and export custom reports for Students, Attendance, Fees, and Exams.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs shadow-md transition-all"
          >
            <Printer className="w-4 h-4" /> Print Report
          </button>
        </div>
      </div>

      {/* Report Selector Tabs */}
      <div className="flex flex-wrap bg-white p-2 rounded-2xl border border-slate-200 gap-2">
        {[
          { id: 'students', label: 'Students Report', icon: Users },
          { id: 'attendance', label: 'Attendance Audit', icon: CalendarCheck },
          { id: 'fees', label: 'Fees & Revenue Report', icon: IndianRupee },
          { id: 'exams', label: 'Exams & Performance', icon: GraduationCap },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = reportType === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setReportType(tab.id as any)}
              className={`flex-1 min-w-[140px] py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                active ? 'bg-blue-600 text-white shadow-md' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-4 h-4" /> {tab.label}
            </button>
          );
        })}
      </div>

      {/* Filter Controls */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center gap-4 text-xs">
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Filter by Course</label>
          <select
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold outline-hidden"
          >
            <option value="">All Courses</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Filter by Batch</label>
          <select
            value={batchFilter}
            onChange={(e) => setBatchFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold outline-hidden"
          >
            <option value="">All Batches</option>
            {batches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.batch_name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Report Data Container */}
      <div className="printable-area bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden p-6">
        <div className="text-center pb-4 mb-4 border-b border-slate-200 hidden print:block">
          <h2 className="text-xl font-black">SUCCESS CAREER ACADEMY, YEOLA</h2>
          <p className="text-xs uppercase font-bold text-blue-800">{reportType} Report Summary</p>
        </div>

        {loading ? (
          <div className="p-8 text-center text-xs text-slate-500 font-medium">Generating Report...</div>
        ) : !reportData || !reportData.data || reportData.data.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">No records found for this report filter.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-700 font-extrabold uppercase">
                  {Object.keys(reportData.data[0]).map((key) => (
                    <th key={key} className="p-3 capitalize">
                      {key.replace(/_/g, ' ')}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {reportData.data.map((row: any, idx: number) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    {Object.values(row).map((val: any, vIdx: number) => (
                      <td key={vIdx} className="p-3 text-slate-800">
                        {val !== null ? String(val) : '-'}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
