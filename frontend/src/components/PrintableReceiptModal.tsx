import React from 'react';
import { X, Printer, CheckCircle } from 'lucide-react';
import { FeePayment } from '../types';

interface PrintableReceiptModalProps {
  receipt: FeePayment | null;
  onClose: () => void;
}

export const PrintableReceiptModal: React.FC<PrintableReceiptModalProps> = ({ receipt, onClose }) => {
  if (!receipt) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-3xl shadow-2xl max-w-xl w-full overflow-hidden border border-slate-200">
        {/* Header toolbar (no-print) */}
        <div className="no-print bg-slate-900 px-6 py-4 flex items-center justify-between text-white">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <CheckCircle className="w-5 h-5 text-emerald-400" />
            <span>Official Fee Payment Receipt</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-semibold transition-colors shadow-sm"
            >
              <Printer className="w-4 h-4" />
              Print Receipt
            </button>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white p-1 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Voucher Content */}
        <div className="printable-area p-8 bg-white text-slate-800 font-sans">
          {/* Academy Branding Header */}
          <div className="text-center border-b-2 border-slate-900 pb-6 mb-6">
            <h2 className="text-2xl font-black tracking-wider text-slate-900 uppercase">
              SUCCESS CAREER ACADEMY
            </h2>
            <p className="text-xs font-bold text-blue-800 tracking-widest uppercase mt-1">
              Yeola | Student Management ERP
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Main Road, Yeola, Maharashtra • Contact: +91 98230 11223
            </p>
          </div>

          {/* Voucher Title */}
          <div className="flex items-center justify-between mb-6 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Receipt Number
              </span>
              <span className="text-base font-extrabold text-blue-900 font-mono">
                {receipt.receipt_no}
              </span>
            </div>
            <div className="text-right">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Date
              </span>
              <span className="text-sm font-semibold text-slate-700">
                {receipt.payment_date}
              </span>
            </div>
          </div>

          {/* Student & Payment Details Table */}
          <div className="space-y-4 text-sm mb-6">
            <div className="grid grid-cols-2 gap-4 bg-slate-50/50 p-4 rounded-xl border border-slate-100">
              <div>
                <span className="text-xs font-medium text-slate-500 block">Student Name</span>
                <span className="font-bold text-slate-900 text-base">{receipt.student_name}</span>
              </div>
              <div>
                <span className="text-xs font-medium text-slate-500 block">Student ID</span>
                <span className="font-bold text-blue-600 text-base font-mono">{receipt.student_code}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 px-4 py-2">
              <div>
                <span className="text-xs font-medium text-slate-500 block">Course Name</span>
                <span className="font-semibold text-slate-800">{receipt.course_name}</span>
              </div>
              <div>
                <span className="text-xs font-medium text-slate-500 block">Batch</span>
                <span className="font-semibold text-slate-800">{receipt.batch_name || 'N/A'}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 px-4 py-2 border-t border-slate-100">
              <div>
                <span className="text-xs font-medium text-slate-500 block">Payment Mode</span>
                <span className="font-semibold text-slate-800">{receipt.payment_mode}</span>
              </div>
              <div>
                <span className="text-xs font-medium text-slate-500 block">Remarks / Notes</span>
                <span className="font-medium text-slate-600">{receipt.remarks || 'Fee installment'}</span>
              </div>
            </div>

            {/* Financial Summary Box */}
            <div className="mt-6 bg-blue-50/70 border-2 border-blue-200 rounded-2xl p-5 space-y-3">
              <div className="flex justify-between items-center text-xs text-slate-600">
                <span>Total Course Fees:</span>
                <span className="font-bold text-slate-800">₹{receipt.total_fees?.toLocaleString('en-IN') || 0}</span>
              </div>
              <div className="flex justify-between items-center text-lg font-black text-emerald-700 pt-2 border-t border-blue-200/60">
                <span>Amount Paid Today:</span>
                <span>₹{receipt.amount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between items-center text-sm font-bold text-rose-600 pt-2 border-t border-blue-200/60">
                <span>Remaining Pending Amount:</span>
                <span>₹{receipt.pending_fees?.toLocaleString('en-IN') || 0}</span>
              </div>
            </div>
          </div>

          {/* Signature & Stamp */}
          <div className="mt-12 flex justify-between items-end pt-8 border-t border-slate-200">
            <div>
              <p className="text-[10px] text-slate-400 uppercase font-semibold">Payment Status</p>
              <span className="inline-block px-3 py-1 bg-emerald-100 text-emerald-800 font-extrabold text-xs rounded-full border border-emerald-300 mt-1">
                VERIFIED & PAID
              </span>
            </div>
            <div className="text-center">
              <div className="w-36 border-b border-slate-400 mb-1" />
              <p className="text-xs font-bold text-slate-800">Authorized Signature</p>
              <p className="text-[10px] text-slate-500">Success Career Academy, Yeola</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
