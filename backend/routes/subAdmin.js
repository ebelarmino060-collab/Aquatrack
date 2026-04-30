const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Commission = require('../models/Commission');
const Audit = require('../models/Audit');
const db = require('../config/database');

// Apply auth and sub_admin role check to all routes
router.use(authMiddleware);
router.use(roleCheck('sub_admin'));

// Get dashboard stats (only for supervised fishermen)
router.get('/dashboard/stats', (req, res) => {
    const supervisorId = req.user.id;
    
    // Get fishermen under this sub-admin
    User.getBySupervisor(supervisorId, (err, fishermen) => {
        if (err) return res.status(500).json({ success: false, message: 'Server error' });
        
        const fishermenIds = fishermen.map(f => f.id);
        const stats = {
            total_fishermen: fishermen.length,
            active_fishermen: fishermen.filter(f => f.status === 'active').length
        };

        if (fishermenIds.length === 0) {
            stats.total_products = 0;
            stats.total_orders = 0;
            stats.total_commission = 0;
            return res.json({ success: true, stats });
        }

        // Count products by supervised fishermen
        const prodSql = 'SELECT COUNT(*) as count FROM products WHERE seller_id IN (?)';
        db.query(prodSql, [fishermenIds], (err, prodResult) => {
            if (err) return res.status(500).json({ success: false, message: 'Server error' });
            stats.total_products = prodResult[0].count;

            // Count orders containing products from supervised fishermen
            const orderSql = `SELECT COUNT(DISTINCT oi.order_id) as count 
                              FROM order_items oi 
                              JOIN products p ON oi.product_id = p.id 
                              WHERE p.seller_id IN (?)`;
            db.query(orderSql, [fishermenIds], (err, orderResult) => {
                if (err) return res.status(500).json({ success: false, message: 'Server error' });
                stats.total_orders = orderResult[0].count;

                // Get commission totals
                const commSql = `SELECT COALESCE(SUM(commission_amount), 0) as total_commission
                                 FROM commissions WHERE seller_id IN (?)`;
                db.query(commSql, [fishermenIds], (err, commResult) => {
                    if (err) return res.status(500).json({ success: false, message: 'Server error' });
                    stats.total_commission = commResult[0].total_commission;

                    res.json({ success: true, stats });
                });
            });
        });
    });
});

// Get supervised fishermen
router.get('/fishermen', (req, res) => {
    User.getBySupervisor(req.user.id, (err, results) => {
        if (err) return res.status(500).json({ success: false, message: 'Server error' });
        res.json({ success: true, fishermen: results });
    });
});

// Get products from supervised fishermen
router.get('/products', (req, res) => {
    User.getBySupervisor(req.user.id, (err, fishermen) => {
        if (err) return res.status(500).json({ success: false, message: 'Server error' });
        
        const fishermenIds = fishermen.map(f => f.id);
        if (fishermenIds.length === 0) {
            return res.json({ success: true, products: [] });
        }

        const sql = `SELECT p.*, u.username as seller_name 
                     FROM products p 
                     LEFT JOIN users u ON p.seller_id = u.id 
                     WHERE p.seller_id IN (?) 
                     ORDER BY p.created_at DESC`;
        db.query(sql, [fishermenIds], (err, results) => {
            if (err) return res.status(500).json({ success: false, message: 'Server error' });
            res.json({ success: true, products: results });
        });
    });
});

// Get orders from supervised fishermen
router.get('/orders', (req, res) => {
    User.getBySupervisor(req.user.id, (err, fishermen) => {
        if (err) return res.status(500).json({ success: false, message: 'Server error' });
        
        const fishermenIds = fishermen.map(f => f.id);
        if (fishermenIds.length === 0) {
            return res.json({ success: true, orders: [] });
        }

        const sql = `SELECT DISTINCT o.*, u.username as customer_name 
                     FROM orders o 
                     JOIN order_items oi ON o.id = oi.order_id 
                     JOIN products p ON oi.product_id = p.id 
                     LEFT JOIN users u ON o.customer_id = u.id
                     WHERE p.seller_id IN (?) 
                     ORDER BY o.created_at DESC`;
        db.query(sql, [fishermenIds], (err, orders) => {
            if (err) return res.status(500).json({ success: false, message: 'Server error' });
            
            if (!orders.length) return res.json({ success: true, orders: [] });

            // Enrich with items
            const orderIds = orders.map(o => o.id);
            const itemSql = `SELECT oi.*, p.name, p.image, p.unit, u.username as seller_name
                             FROM order_items oi
                             JOIN products p ON oi.product_id = p.id
                             LEFT JOIN users u ON p.seller_id = u.id
                             WHERE oi.order_id IN (?) AND p.seller_id IN (?)`;
            db.query(itemSql, [orderIds, fishermenIds], (err, items) => {
                if (err) return res.json({ success: true, orders });
                const itemMap = {};
                items.forEach(i => {
                    if (!itemMap[i.order_id]) itemMap[i.order_id] = [];
                    itemMap[i.order_id].push(i);
                });
                orders.forEach(o => { o.items = itemMap[o.id] || []; });
                res.json({ success: true, orders });
            });
        });
    });
});

// Get commissions from supervised fishermen
router.get('/commissions', (req, res) => {
    User.getBySupervisor(req.user.id, (err, fishermen) => {
        if (err) return res.status(500).json({ success: false, message: 'Server error' });
        
        const fishermenIds = fishermen.map(f => f.id);
        if (fishermenIds.length === 0) {
            return res.json({ success: true, commissions: [] });
        }

        const sql = `SELECT c.*, u.username as seller_name, o.order_number
                     FROM commissions c
                     LEFT JOIN users u ON c.seller_id = u.id
                     LEFT JOIN orders o ON c.order_id = o.id
                     WHERE c.seller_id IN (?)
                     ORDER BY c.created_at DESC`;
        db.query(sql, [fishermenIds], (err, results) => {
            if (err) return res.status(500).json({ success: false, message: 'Server error' });
            res.json({ success: true, commissions: results });
        });
    });
});

// Update fisherman status (only supervised fishermen)
router.put('/fishermen/:id/status', (req, res) => {
    const { status } = req.body;
    const fishermenId = req.params.id;

    if (!['active', 'inactive', 'suspended'].includes(status)) {
        return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    // Verify this fisherman is under this sub-admin's supervision
    const sql = 'SELECT id FROM users WHERE id = ? AND supervisor_id = ? AND role = \'fishermen\'';
    db.query(sql, [fishermenId, req.user.id], (err, results) => {
        if (err) return res.status(500).json({ success: false, message: 'Server error' });
        if (results.length === 0) {
            return res.status(403).json({ success: false, message: 'Not authorized to manage this fisherman' });
        }

        User.updateStatus(fishermenId, status, (err) => {
            if (err) return res.status(500).json({ success: false, message: 'Error updating status' });
            
            Audit.create(req.user.id, 'sub_admin_updated_fisherman_status', 
                JSON.stringify({ fisherman_id: fishermenId, status }), req.ip, null, () => {});
            
            res.json({ success: true, message: 'Fisherman status updated' });
        });
    });
});

module.exports = router;
