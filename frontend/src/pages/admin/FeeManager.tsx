import React, { useState, useEffect } from 'react';
import { IndianRupee, PlusCircle, Printer, Search, CheckCircle, Clock } from 'lucide-react';
import { FeePayment, Student } from '../../types';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

interface FeeManagerProps {
  onPrintReceipt: (receipt: FeePayment) => void;
}

export const FeeManager: React.FC<FeeManagerProps> = ({ onPrintReceipt }) => {
  const { showToast } = useToast();
  const [data, setData] = useState<any>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);

  const [showRecordModal, setShowRecordModal] = useState(false);
  const [payForm, setPayForm] = useState({
    student_id: '',
    amount: '',
    payment_mode: 'UPI',
    payment_date: new Date().toISOString().split('T')[0],
    remarks: 'Installment fee payment',
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchFeesData = async () => {
    setLoading(true);
    try {
      const [fData, sList] = await Promise.all([api.getFeesOverview(), api.getStudents()]);
      setData(fData);
      setStudents(sList);
      if (sList.length > 0) {
        setPayForm((prev) => ({ ...prev, student_id: String(sList[0].id) }));
      }
    } catch (err: any) {
      showToast('Failed to load fees data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeesData();
  }, []);

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payForm.student_id || !payForm.amount || Number(payForm.amount) <= 0) {
      showToast('Please select a student and enter a valid amount', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.recordPayment({
        student_id: Number(payForm.student_id),
        amount: Number(payForm.amount),
        payment_mode: payForm.payment_mode,
        payment_date: payForm.payment_date,
        remarks: payForm.remarks,
      });

      showToast(`Payment of ₹${payForm.amount} recorded! Remaining balance updated.`, 'success');
      setShowRecordModal(false);
      setPayForm({
        student_id: students[0]?.id ? String(students[0].id) : '',
        amount: '',
        payment_mode: 'UPI',
        payment_date: new Date().toISOString().split('T')[0],
        remarks: 'Installment fee payment',
      });
      await fetchFeesData();
      if (res.receipt) {
        onPrintReceipt(res.receipt);
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to record payment', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !data) {
    return <div className="p-8 text-center text-xs text-slate-500 font-medium">Loading Fees Ledger...</div>;
  }

  const { stats, payments, studentFeeStatuses } = data;
  const selectedStudent = students.find((s) => s.id === Number(payForm.student_id));

  return (
    <div className="space-y-6">
      {/* Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-blue-600 uppercase tracking-widest mb-1">
            <IndianRupee className="w-4 h-4" />
            Financial Management
          </div>
          <h1 className="text-xl font-black text-slate-900">Fees & Transactions Ledger</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Record student payments, track pending course dues, and print official academy receipts.
          </p>
        </div>

        <button
          onClick={() => setShowRecordModal(true)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          + Record Payment
        </button>
      </div>

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <span className="text-xs font-semibold text-slate-500">Total Course Fees</span>
          <h3 className="text-xl font-black text-slate-900 mt-1">
            ₹{stats.totalFees.toLocaleString('en-IN')}
          </h3>
        </div>
        <div className="bg-emerald-50 p-5 rounded-2xl border border-emerald-200">
          <span className="text-xs font-semibold text-emerald-700">Fees Collected</span>
          <h3 className="text-xl font-black text-emerald-800 mt-1">
            ₹{stats.collectedFees.toLocaleString('en-IN')}
          </h3>
        </div>
        <div className="bg-amber-50 p-5 rounded-2xl border border-amber-200">
          <span className="text-xs font-semibold text-amber-700">Pending Fees</span>
          <h3 className="text-xl font-black text-amber-800 mt-1">
            ₹{stats.pendingFees.toLocaleString('en-IN')}
          </h3>
        </div>
        <div className="bg-blue-50 p-5 rounded-2xl border border-blue-200">
          <span className="text-xs font-semibold text-blue-700">Today's Collection</span>
          <h3 className="text-xl font-black text-blue-900 mt-1">
            ₹{stats.todayCollection.toLocaleString('en-IN')}
          </h3>
        </div>
      </div>

      {/* Student Fee Statuses & Transactions */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden p-6">
        <h3 className="font-bold text-slate-900 text-sm mb-4">Payment Transactions History</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-bold uppercase">
                <th className="p-3">Receipt No</th>
                <th className="p-3">Student Name</th>
                <th className="p-3">Course</th>
                <th className="p-3">Amount Paid</th>
                <th className="p-3">Date</th>
                <th className="p-3">Mode</th>
                <th className="p-3 text-right">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {payments.map((p: any) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="p-3 font-mono font-bold text-blue-600">{p.receipt_no}</td>
                  <td className="p-3 font-bold text-slate-900">
                    {p.student_name} ({p.student_code})
                  </td>
                  <td className="p-3 text-slate-700">{p.course_name}</td>
                  <td className="p-3 font-black text-emerald-700">₹{p.amount.toLocaleString('en-IN')}</td>
                  <td className="p-3 font-mono text-slate-500">{p.payment_date}</td>
                  <td className="p-3 text-slate-600">{p.payment_mode}</td>
                  <td className="p-3 text-right">
                    <button
                      onClick={() => onPrintReceipt(p)}
                      className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 font-bold text-[10px] inline-flex items-center gap-1.5 transition-colors"
                    >
                      <Printer className="w-3.5 h-3.5" /> View Receipt
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Payment Modal */}
      {showRecordModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full border border-slate-200 shadow-2xl">
            <h3 className="text-base font-bold text-slate-900 mb-4">Record Fee Payment</h3>
            <form onSubmit={handleRecordPayment} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Select Student *</label>
                <select
                  value={payForm.student_id}
                  onChange={(e) => setPayForm({ ...payForm, student_id: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold outline-hidden"
                >
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.full_name} ({s.student_id}) — Due: ₹{s.pending_fees}
                    </option>
                  ))}
                </select>
              </div>

              {selectedStudent && (
                <div className="bg-blue-50 p-3 rounded-xl text-[11px] space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Total Course Fee:</span>
                    <span className="font-bold text-slate-800">₹{selectedStudent.total_fees}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Already Paid:</span>
                    <span className="font-bold text-emerald-700">₹{selectedStudent.paid_fees}</span>
                  </div>
                  <div className="flex justify-between font-bold text-rose-700">
                    <span>Pending Due Amount:</span>
                    <span>₹{selectedStudent.pending_fees}</span>
                  </div>
                </div>
              )}

              <div>
                <label className="block font-bold text-slate-700 mb-1">Payment Amount (₹) *</label>
                <input
                  type="number"
                  required
                  placeholder="e.g. 5000"
                  value={payForm.amount}
                  onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Payment Mode *</label>
                  <select
                    value={payForm.payment_mode}
                    onChange={(e) => setPayForm({ ...payForm, payment_mode: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold outline-hidden"
                  >
                    <option value="UPI">UPI / GPay</option>
                    <option value="Cash">Cash</option>
                    <option value="Online">Online Transfer</option>
                    <option value="Cheque">Cheque</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Payment Date *</label>
                  <input
                    type="date"
                    required
                    value={payForm.payment_date}
                    onChange={(e) => setPayForm({ ...payForm, payment_date: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Remarks / Note</label>
                <input
                  type="text"
                  placeholder="Optional remarks"
                  value={payForm.remarks}
                  onChange={(e) => setPayForm({ ...payForm, remarks: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium outline-hidden"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowRecordModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-700 shadow-md"
                >
                  {submitting ? 'Recording...' : 'Record Payment & Print Receipt'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
