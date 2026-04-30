const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const Order = require('../models/Order');
const Transaction = require('../models/Transaction');
const Audit = require('../models/Audit');
const db = require('../config/database');

// ============================================================
// Submit GCash reference number (Customer)
// After paying outside the system, customer submits the ref #
// ============================================================
router.post('/gcash/submit-reference', authMiddleware, roleCheck('customer'), (req, res) => {
    const { order_id, gcash_reference } = req.body;

    if (!order_id || !gcash_reference) {
        return res.status(400).json({
            success: false,
            message: 'Order ID and GCash reference number are required'
        });
    }

    const ref = gcash_reference.trim();
    if (ref.length < 4 || ref.length > 50) {
        return res.status(400).json({
            success: false,
            message: 'GCash reference number must be between 4 and 50 characters'
        });
    }

    Order.findById(order_id, (err, results) => {
        if (err) return res.status(500).json({ success: false, message: 'Server error' });
        if (!results || results.length === 0) return res.status(404).json({ success: false, message: 'Order not found' });

        const order = results[0];

        if (order.customer_id !== req.user.id) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }

        if (order.payment_method !== 'gcash') {
            return res.status(400).json({ success: false, message: 'This order does not use GCash payment' });
        }

        if (order.payment_status === 'paid') {
            return res.status(400).json({ success: false, message: 'This order is already paid' });
        }

        // Save the reference number and mark payment as pending (awaiting seller verification)
        const sql = 'UPDATE orders SET gcash_reference = ?, payment_status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?';
        db.query(sql, [ref, 'pending', order_id], (err) => {
            if (err) return res.status(500).json({ success: false, message: 'Error saving reference number' });

            // Update transaction record
            Transaction.updateByOrder(order_id, {
                transaction_number: ref,
                status: 'pending',
                notes: 'GCash reference submitted by customer - awaiting seller verification'
            }, () => {});

            Audit.create(
                req.user.id,
                'gcash_reference_submitted',
                JSON.stringify({ order_id, gcash_reference: ref }),
                req.ip,
                null,
                () => {}
            );

            res.json({
                success: true,
                message: 'GCash reference number submitted successfully. The seller will verify your payment.'
            });
        });
    });
});

// ============================================================
// Get seller GCash info for an order (Customer)
// Returns the seller's GCash number/QR for the buyer to pay
// ============================================================
router.get('/seller-gcash/:order_id', authMiddleware, roleCheck('customer'), (req, res) => {
    const orderId = req.params.order_id;

    Order.findById(orderId, (err, results) => {
        if (err) return res.status(500).json({ success: false, message: 'Server error' });
        if (!results || results.length === 0) return res.status(404).json({ success: false, message: 'Order not found' });

        const order = results[0];

        if (order.customer_id !== req.user.id) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }

        // Find the seller(s) for this order
        const sql = `SELECT DISTINCT u.id, u.full_name, u.username, u.gcash_number, u.gcash_qr 
                     FROM order_items oi 
                     JOIN products p ON oi.product_id = p.id 
                     JOIN users u ON p.seller_id = u.id 
                     WHERE oi.order_id = ? LIMIT 1`;

        db.query(sql, [orderId], (err, sellers) => {
            if (err) return res.status(500).json({ success: false, message: 'Server error' });
            if (!sellers || sellers.length === 0) {
                return res.status(404).json({ success: false, message: 'Seller not found for this order' });
            }

            const seller = sellers[0];

            res.json({
                success: true,
                seller: {
                    name: seller.full_name || seller.username,
                    gcash_number: seller.gcash_number || null,
                    gcash_qr: seller.gcash_qr || null
                },
                order: {
                    id: order.id,
                    total_amount: order.total_amount,
                    gcash_reference: order.gcash_reference || null,
                    payment_status: order.payment_status
                }
            });
        });
    });
});

// ============================================================
// Get admin GCash info for commission payment (Seller)
// Returns the admin's GCash number/QR for seller to pay 3% commission
// ============================================================
router.get('/admin-gcash', authMiddleware, roleCheck('fishermen'), (req, res) => {
    // Find admin user with GCash configured
    const sql = `SELECT id, full_name, username, gcash_number, gcash_qr 
                 FROM users WHERE role = 'admin' AND (gcash_number IS NOT NULL OR gcash_qr IS NOT NULL) LIMIT 1`;
    db.query(sql, (err, admins) => {
        if (err) return res.status(500).json({ success: false, message: 'Server error' });
        if (!admins || admins.length === 0) {
            return res.status(404).json({ success: false, message: 'Admin GCash not configured yet' });
        }

        const admin = admins[0];
        res.json({
            success: true,
            admin: {
                name: admin.full_name || admin.username,
                gcash_number: admin.gcash_number || null,
                gcash_qr: admin.gcash_qr || null
            }
        });
    });
});

// ============================================================
// Get seller's pending commissions for payment (Seller)
// ============================================================
router.get('/commission/pending', authMiddleware, roleCheck('fishermen'), (req, res) => {
    const sql = `
        SELECT c.*, o.order_number, o.created_at as order_date
        FROM commissions c
        JOIN orders o ON c.order_id = o.id
        WHERE c.seller_id = ? AND c.status = 'pending'
        ORDER BY c.created_at DESC
    `;
    db.query(sql, [req.user.id], (err, results) => {
        if (err) return res.status(500).json({ success: false, message: 'Server error' });

        const totalCommission = results.reduce((sum, c) => sum + parseFloat(c.commission_amount), 0);
        res.json({
            success: true,
            commissions: results,
            total_pending: totalCommission
        });
    });
});

// ============================================================
// Submit GCash reference for commission payment (Seller → Admin)
// Seller pays their 3% commission to admin via GCash
// ============================================================
router.post('/commission/submit-reference', authMiddleware, roleCheck('fishermen'), (req, res) => {
    const { commission_ids, gcash_reference } = req.body;

    if (!commission_ids || !Array.isArray(commission_ids) || commission_ids.length === 0) {
        return res.status(400).json({ success: false, message: 'Commission IDs are required' });
    }

    if (!gcash_reference) {
        return res.status(400).json({ success: false, message: 'GCash reference number is required' });
    }

    const ref = gcash_reference.trim();
    if (ref.length < 4 || ref.length > 50) {
        return res.status(400).json({ success: false, message: 'GCash reference number must be between 4 and 50 characters' });
    }

    // Verify all commissions belong to this seller and are pending
    const placeholders = commission_ids.map(() => '?').join(',');
    const verifySql = `SELECT id, commission_amount FROM commissions WHERE id IN (${placeholders}) AND seller_id = ? AND status = 'pending'`;
    db.query(verifySql, [...commission_ids, req.user.id], (err, results) => {
        if (err) return res.status(500).json({ success: false, message: 'Server error' });
        if (!results || results.length !== commission_ids.length) {
            return res.status(400).json({ success: false, message: 'Some commissions are invalid, already settled, or do not belong to you' });
        }

        const totalAmount = results.reduce((sum, c) => sum + parseFloat(c.commission_amount), 0);

        // Update commissions with GCash reference and mark as 'paid' (awaiting admin verification)
        const updateSql = `UPDATE commissions SET gcash_reference = ?, status = 'paid' WHERE id IN (${placeholders}) AND seller_id = ?`;
        db.query(updateSql, [ref, ...commission_ids, req.user.id], (err) => {
            if (err) return res.status(500).json({ success: false, message: 'Error updating commissions' });

            Audit.create(
                req.user.id,
                'commission_gcash_submitted',
                JSON.stringify({ commission_ids, gcash_reference: ref, total_amount: totalAmount }),
                req.ip,
                null,
                () => {}
            );

            res.json({
                success: true,
                message: 'Commission payment reference submitted! Total: ₱' + totalAmount.toFixed(2) + '. Awaiting admin verification.',
                total_paid: totalAmount
            });
        });
    });
});

// ============================================================
// Get order payment status (any authenticated user)
// ============================================================
router.get('/status/:order_id', authMiddleware, (req, res) => {
    Order.findById(req.params.order_id, (err, results) => {
        if (err) return res.status(500).json({ success: false, message: 'Error fetching order' });
        if (!results || results.length === 0) return res.status(404).json({ success: false, message: 'Order not found' });

        const order = results[0];
        if (req.user.role !== 'admin' && order.customer_id !== req.user.id) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }

        res.json({
            success: true,
            payment_status: order.payment_status,
            order_status: order.status,
            gcash_reference: order.gcash_reference || null
        });
    });
});

module.exports = router;
