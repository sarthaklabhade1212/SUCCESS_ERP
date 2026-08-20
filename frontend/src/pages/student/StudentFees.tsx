import React, { useState, useEffect } from 'react';
import { IndianRupee, Printer } from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { FeePayment } from '../../types';

interface StudentFeesProps {
  onPrintReceipt?: (receipt: FeePayment) => void;
}

export const StudentFees: React.FC<StudentFeesProps> = ({ onPrintReceipt }) => {
  const { showToast } = useToast();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFees = async () => {
      try {
        const meRes = await api.getMe();
        if (meRes.studentDetails) {
          const profile = await api.getStudentById(meRes.studentDetails.id);
          setData(profile);
        }
      } catch (err: any) {
        showToast('Failed to load fee details', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchFees();
  }, []);

  if (loading || !data) {
    return <div className="p-8 text-center text-xs text-slate-500 font-medium">Loading Fee Receipts...</div>;
  }

  const { student, payments } = data;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
        <div>
          <h1 className="text-xl font-black text-slate-900">Fees Status & Payment Receipts</h1>
          <p className="text-xs text-slate-500 mt-0.5">Success Career Academy official fee ledger.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <span className="text-xs text-slate-500 font-semibold">Total Course Fees</span>
          <h3 className="text-xl font-black text-slate-900 mt-1">₹{student.total_fees.toLocaleString('en-IN')}</h3>
        </div>
        <div className="bg-emerald-50 p-5 rounded-2xl border border-emerald-200">
          <span className="text-xs text-emerald-700 font-semibold">Total Paid Amount</span>
          <h3 className="text-xl font-black text-emerald-800 mt-1">₹{student.paid_fees.toLocaleString('en-IN')}</h3>
        </div>
        <div className="bg-rose-50 p-5 rounded-2xl border border-rose-200">
          <span className="text-xs text-rose-700 font-semibold">Remaining Balance</span>
          <h3 className="text-xl font-black text-rose-800 mt-1">₹{student.pending_fees.toLocaleString('en-IN')}</h3>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden p-6">
        <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider mb-4">Payment Receipts</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-bold uppercase">
                <th className="p-3">Receipt No</th>
                <th className="p-3">Payment Date</th>
                <th className="p-3">Amount</th>
                <th className="p-3">Payment Mode</th>
                <th className="p-3 text-right">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {payments.map((p: any) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="p-3 font-mono font-bold text-blue-600">{p.receipt_no}</td>
                  <td className="p-3 text-slate-600 font-mono">{p.payment_date}</td>
                  <td className="p-3 font-black text-emerald-700">₹{p.amount.toLocaleString('en-IN')}</td>
                  <td className="p-3 text-slate-600">{p.payment_mode}</td>
                  <td className="p-3 text-right">
                    {onPrintReceipt && (
                      <button
                        onClick={() => onPrintReceipt(p)}
                        className="px-3 py-1 bg-blue-50 text-blue-600 hover:bg-blue-100 font-bold text-[10px] rounded-lg inline-flex items-center gap-1"
                      >
                        <Printer className="w-3.5 h-3.5" /> View Receipt
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
