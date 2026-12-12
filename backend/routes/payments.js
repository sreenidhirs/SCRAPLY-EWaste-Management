
const express = require('express');
const router = express.Router();

const db = require('../config/db');
const authenticateToken = require('../middleware/auth');

const isAdmin = (req) =>
    String(req.user.role || '').toLowerCase() === 'admin';

// USER: View own payment history
router.get('/', authenticateToken, async (req, res) => {
    try {
        const [payments] = await db.promise().query(
            `SELECT
                p.payment_id,
                p.pickup_id,
                p.amount,
                p.payment_method,
                p.payment_status,
                p.transaction_reference,
                p.created_at,
                p.paid_at,
                pr.request_code,
                pr.status AS pickup_status
             FROM payments p
             INNER JOIN pickup_requests pr
                ON p.pickup_id = pr.pickup_id
             WHERE pr.user_id = ?
             ORDER BY p.created_at DESC`,
            [req.user.user_id]
        );

        res.json({
            success: true,
            count: payments.length,
            payments
        });

    } catch (error) {
        console.error('Payment history error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch payment history.'
        });
    }
});

// USER: View earnings summary
router.get('/summary', authenticateToken, async (req, res) => {
    try {
        const [rows] = await db.promise().query(
            `SELECT
                COALESCE(SUM(CASE
                    WHEN p.payment_status = 'Paid'
                    THEN p.amount ELSE 0 END), 0) AS total_earned,

                COALESCE(SUM(CASE
                    WHEN p.payment_status IN ('Pending', 'Approved')
                    THEN p.amount ELSE 0 END), 0) AS amount_processing,

                COUNT(p.payment_id) AS total_payments

             FROM payments p
             INNER JOIN pickup_requests pr
                ON p.pickup_id = pr.pickup_id
             WHERE pr.user_id = ?`,
            [req.user.user_id]
        );

        res.json({
            success: true,
            summary: rows[0]
        });

    } catch (error) {
        console.error('Earnings summary error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch earnings summary.'
        });
    }
});

// ADMIN: Create a pending payment after collection and inspection
router.post('/admin', authenticateToken, async (req, res) => {
    if (!isAdmin(req)) {
        return res.status(403).json({
            success: false,
            message: 'Only admins can create payment records.'
        });
    }

    const pickup_id = Number(req.body.pickup_id);
    const amount = Number(req.body.amount);
    const payment_method = req.body.payment_method || null;

    if (
        !Number.isInteger(pickup_id) ||
        pickup_id < 1 ||
        !Number.isFinite(amount) ||
        amount <= 0
    ) {
        return res.status(400).json({
            success: false,
            message: 'Provide a valid pickup ID and final payment amount.'
        });
    }

    try {
        const [pickups] = await db.promise().query(
            `SELECT pickup_id, status
             FROM pickup_requests
             WHERE pickup_id = ?`,
            [pickup_id]
        );

        if (pickups.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Pickup request not found.'
            });
        }

        if (!['Collected', 'Completed'].includes(pickups[0].status)) {
            return res.status(400).json({
                success: false,
                message: 'Payment can only be created after collection and inspection.'
            });
        }

        const [result] = await db.promise().query(
            `INSERT INTO payments
                (pickup_id, amount, payment_method, payment_status)
             VALUES (?, ?, ?, 'Pending')`,
            [pickup_id, amount.toFixed(2), payment_method]
        );

        res.status(201).json({
            success: true,
            message: 'Pending payment record created successfully.',
            payment_id: result.insertId,
            pickup_id,
            amount: amount.toFixed(2),
            payment_status: 'Pending'
        });

    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                success: false,
                message: 'A payment record already exists for this pickup.'
            });
        }

        console.error('Payment creation error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Failed to create payment record.'
        });
    }
});

// ADMIN: Approve a pending payment
router.patch('/admin/:id/approve', authenticateToken, async (req, res) => {
    if (!isAdmin(req)) {
        return res.status(403).json({
            success: false,
            message: 'Only admins can approve payments.'
        });
    }

    const paymentId = Number(req.params.id);

    if (!Number.isInteger(paymentId) || paymentId < 1) {
        return res.status(400).json({
            success: false,
            message: 'Invalid payment ID.'
        });
    }

    try {
        const [result] = await db.promise().query(
            `UPDATE payments
             SET payment_status = 'Approved'
             WHERE payment_id = ?
             AND payment_status = 'Pending'`,
            [paymentId]
        );

        if (result.affectedRows === 0) {
            return res.status(400).json({
                success: false,
                message: 'Payment not found or is not pending.'
            });
        }

        res.json({
            success: true,
            message: 'Payment approved successfully.'
        });

    } catch (error) {
        console.error('Payment approval error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Failed to approve payment.'
        });
    }
});

// ADMIN: Record actual payment completion
router.patch('/admin/:id/complete', authenticateToken, async (req, res) => {
    if (!isAdmin(req)) {
        return res.status(403).json({
            success: false,
            message: 'Only admins can complete payments.'
        });
    }

    const paymentId = Number(req.params.id);
    const { transaction_reference } = req.body;

    if (
        !Number.isInteger(paymentId) ||
        paymentId < 1 ||
        typeof transaction_reference !== 'string' ||
        !transaction_reference.trim()
    ) {
        return res.status(400).json({
            success: false,
            message: 'Provide a valid payment ID and transaction reference.'
        });
    }

    try {
        const [result] = await db.promise().query(
            `UPDATE payments
             SET payment_status = 'Paid',
                 transaction_reference = ?,
                 paid_at = NOW()
             WHERE payment_id = ?
             AND payment_status = 'Approved'`,
            [transaction_reference.trim(), paymentId]
        );

        if (result.affectedRows === 0) {
            return res.status(400).json({
                success: false,
                message: 'Payment not found or has not been approved.'
            });
        }

        res.json({
            success: true,
            message: 'Payment completion recorded successfully.'
        });

    } catch (error) {
        console.error('Payment completion error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Failed to complete payment.'
        });
    }
});

module.exports = router;
