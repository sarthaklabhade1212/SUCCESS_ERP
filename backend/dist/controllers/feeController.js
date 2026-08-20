"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getReceiptDetails = exports.recordFeePayment = exports.getFeesOverview = void 0;
const db_js_1 = require("../config/db.js");
const getFeesOverview = (req, res) => {
    const stats = db_js_1.db.prepare(`
    SELECT 
      SUM(total_fees) as total_fees,
      SUM(paid_fees) as collected_fees,
      SUM(pending_fees) as pending_fees,
      (
        SELECT COALESCE(SUM(amount), 0) 
        FROM fees_payments 
        WHERE payment_date = DATE('now')
      ) as today_collection
    FROM students
  `).get();
    const payments = db_js_1.db.prepare(`
    SELECT 
      fp.*,
      s.student_id as student_code,
      s.full_name as student_name,
      c.name as course_name,
      s.total_fees,
      s.paid_fees,
      s.pending_fees
    FROM fees_payments fp
    JOIN students s ON fp.student_id = s.id
    JOIN courses c ON s.course_id = c.id
    ORDER BY fp.payment_date DESC, fp.id DESC
  `).all();
    const studentFeeStatuses = db_js_1.db.prepare(`
    SELECT 
      s.id,
      s.student_id as student_code,
      s.full_name,
      s.mobile,
      c.name as course_name,
      b.batch_name,
      s.total_fees,
      s.paid_fees,
      s.pending_fees,
      (SELECT MAX(payment_date) FROM fees_payments WHERE student_id = s.id) as last_payment_date
    FROM students s
    JOIN courses c ON s.course_id = c.id
    JOIN batches b ON s.batch_id = b.id
    ORDER BY s.pending_fees DESC
  `).all();
    res.json({
        stats: {
            totalFees: stats.total_fees || 0,
            collectedFees: stats.collected_fees || 0,
            pendingFees: stats.pending_fees || 0,
            todayCollection: stats.today_collection || 0,
        },
        payments,
        studentFeeStatuses,
    });
};
exports.getFeesOverview = getFeesOverview;
const recordFeePayment = (req, res) => {
    const { student_id, amount, payment_mode, payment_date, remarks } = req.body;
    if (!student_id || !amount || Number(amount) <= 0 || !payment_mode) {
        return res.status(400).json({ message: 'Valid student, amount, and payment mode required' });
    }
    const student = db_js_1.db.prepare(`SELECT * FROM students WHERE id = ?`).get(student_id);
    if (!student) {
        return res.status(404).json({ message: 'Student not found' });
    }
    const payAmount = Number(amount);
    const newPaid = student.paid_fees + payAmount;
    const newPending = Math.max(0, student.total_fees - newPaid);
    const receiptNo = `REC-${Date.now().toString().slice(-6)}`;
    const dateStr = payment_date || new Date().toISOString().split('T')[0];
    const payTransaction = db_js_1.db.transaction(() => {
        db_js_1.db.prepare(`
      INSERT INTO fees_payments (receipt_no, student_id, amount, payment_date, payment_mode, remarks)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(receiptNo, student_id, payAmount, dateStr, payment_mode, remarks || null);
        db_js_1.db.prepare(`
      UPDATE students SET
        paid_fees = ?,
        pending_fees = ?
      WHERE id = ?
    `).run(newPaid, newPending, student_id);
        return receiptNo;
    });
    try {
        const generatedReceipt = payTransaction();
        // Retrieve full receipt record for front-end print receipt view
        const receiptData = db_js_1.db.prepare(`
      SELECT 
        fp.*,
        s.student_id as student_code,
        s.full_name as student_name,
        s.mobile,
        c.name as course_name,
        b.batch_name,
        s.total_fees,
        s.paid_fees,
        s.pending_fees
      FROM fees_payments fp
      JOIN students s ON fp.student_id = s.id
      JOIN courses c ON s.course_id = c.id
      JOIN batches b ON s.batch_id = b.id
      WHERE fp.receipt_no = ?
    `).get(generatedReceipt);
        res.status(201).json({
            message: 'Payment recorded successfully',
            receipt: receiptData,
        });
    }
    catch (error) {
        res.status(500).json({ message: error.message || 'Failed to record payment' });
    }
};
exports.recordFeePayment = recordFeePayment;
const getReceiptDetails = (req, res) => {
    const { receipt_no } = req.params;
    const receipt = db_js_1.db.prepare(`
    SELECT 
      fp.*,
      s.student_id as student_code,
      s.full_name as student_name,
      s.mobile,
      s.address,
      s.city,
      c.name as course_name,
      b.batch_name,
      s.total_fees,
      s.paid_fees,
      s.pending_fees
    FROM fees_payments fp
    JOIN students s ON fp.student_id = s.id
    JOIN courses c ON s.course_id = c.id
    JOIN batches b ON s.batch_id = b.id
    WHERE fp.receipt_no = ?
  `).get(receipt_no);
    if (!receipt) {
        return res.status(404).json({ message: 'Receipt not found' });
    }
    res.json(receipt);
};
exports.getReceiptDetails = getReceiptDetails;
