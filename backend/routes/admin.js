const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const authMiddleware = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Transaction = require('../models/Transaction');
const Commission = require('../models/Commission');
const Audit = require('../models/Audit');
const DtiPrice = require('../models/DtiPrice');
const db = require('../config/database');

// Apply auth and admin role check to all routes
router.use(authMiddleware);
router.use(roleCheck('admin'));

// Get dashboard statistics
router.get('/dashboard/stats', (req, res) => {
    const stats = {};

    // Get order stats
    Order.getStats((err, orderStats) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Error fetching order stats'
            });
        }

        stats.orders = orderStats[0];

        // Get transaction stats
        Transaction.getStats((err, txnStats) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: 'Error fetching transaction stats'
                });
            }

            stats.transactions = txnStats[0];

            // Get product count
            Product.count((err, productCount) => {
                if (err) {
                    return res.status(500).json({
                        success: false,
                        message: 'Error fetching product count'
                    });
                }

                stats.total_products = productCount[0].count;

                // Get user counts by role
                User.countByRole('customer', (err, customerCount) => {
                    if (err) return res.status(500).json({ success: false, message: 'Error' });
                    
                    User.countByRole('fishermen', (err, fishermenCount) => {
                        if (err) return res.status(500).json({ success: false, message: 'Error' });

                        stats.total_customers = customerCount[0].count;
                        stats.total_fishermen = fishermenCount[0].count;

                        res.json({
                            success: true,
                            stats: stats
                        });
                    });
                });
            });
        });
    });
});

// Get all users
router.get('/users', (req, res) => {
    User.getAll((err, results) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Server error'
            });
        }

        res.json({
            success: true,
            users: results
        });
    });
});

// Get users by role
router.get('/users/role/:role', (req, res) => {
    User.getByRole(req.params.role, (err, results) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Server error'
            });
        }

        res.json({
            success: true,
            users: results
        });
    });
});

// Update user status
router.put('/users/:id/status', (req, res) => {
    const { status } = req.body;

    if (!['active', 'inactive', 'suspended'].includes(status)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid status'
        });
    }

    User.updateStatus(req.params.id, status, (err, result) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Error updating user status'
            });
        }

        res.json({
            success: true,
            message: 'User status updated successfully'
        });
    });
});

// Delete user
router.delete('/users/:id', (req, res) => {
    User.delete(req.params.id, (err, result) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Error deleting user'
            });
        }

        res.json({
            success: true,
            message: 'User deleted successfully'
        });
    });
});

// Get all products
router.get('/products', (req, res) => {
    Product.getAll((err, results) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Server error'
            });
        }

        res.json({
            success: true,
            products: results
        });
    });
});

// Update product status
router.put('/products/:id/status', (req, res) => {
    const { status } = req.body;

    if (!['available', 'sold', 'reserved'].includes(status)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid status'
        });
    }

    Product.updateStatus(req.params.id, status, (err, result) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Error updating product status'
            });
        }

        res.json({
            success: true,
            message: 'Product status updated successfully'
        });
    });
});

// Delete product
router.delete('/products/:id', (req, res) => {
    Product.delete(req.params.id, (err, result) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Error deleting product'
            });
        }

        res.json({
            success: true,
            message: 'Product deleted successfully'
        });
    });
});

// Get all orders
router.get('/orders', (req, res) => {
    Order.getAll((err, results) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Server error'
            });
        }

        if (!results.length) return res.json({ success: true, orders: [] });

        // Enrich with items
        const orderIds = results.map(o => o.id);
        const sql = `SELECT oi.*, oi.order_id, p.name, p.image, p.unit,
                            u.username as seller_name
                     FROM order_items oi
                     JOIN products p ON oi.product_id = p.id
                     LEFT JOIN users u ON p.seller_id = u.id
                     WHERE oi.order_id IN (?)`;
        db.query(sql, [orderIds], (err2, items) => {
            if (err2) return res.json({ success: true, orders: results });
            const itemMap = {};
            items.forEach(i => {
                if (!itemMap[i.order_id]) itemMap[i.order_id] = [];
                itemMap[i.order_id].push(i);
            });
            results.forEach(o => { o.items = itemMap[o.id] || []; });
            res.json({ success: true, orders: results });
        });
    });
});

// Update order (status and/or payment_status)
router.put('/orders/:id', (req, res) => {
    const { status, payment_status } = req.body;
    let updated = false;

    // Update order status if provided
    if (status) {
        if (!['pending', 'processing', 'shipped', 'delivered', 'cancelled'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid status'
            });
        }

        Order.updateStatus(req.params.id, status, (err, result) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: 'Error updating order status'
                });
            }

            updated = true;

            // Auto-create commissions when order is delivered
            if (status === 'delivered') {
                Commission.existsForOrder(req.params.id, (err, exists) => {
                    if (!err && !exists) {
                        Commission.createForOrder(req.params.id, (err, commissions) => {
                            if (!err && commissions) {
                                Audit.create(req.user.id, 'commission_created', JSON.stringify({ order_id: req.params.id, commissions: commissions.length }), req.ip, null, () => {});
                            }
                        });
                    }
                });
            }

            // Auto-cancel commissions if order is cancelled
            if (status === 'cancelled') {
                Commission.cancelByOrder(req.params.id, () => {});
            }

            // If only status update, return now
            if (!payment_status) {
                return res.json({
                    success: true,
                    message: 'Order status updated successfully'
                });
            }
        });
    }

    // Update payment status if provided
    if (payment_status) {
        if (!['pending', 'paid', 'failed'].includes(payment_status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid payment status'
            });
        }

        Order.updatePaymentStatus(req.params.id, payment_status, (err, result) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: 'Error updating payment status'
                });
            }

            return res.json({
                success: true,
                message: updated ? 'Order updated successfully' : 'Payment status updated successfully'
            });
        });
    }

    // If neither provided
    if (!status && !payment_status) {
        return res.status(400).json({
            success: false,
            message: 'No updates provided'
        });
    }
});

// Update order status (legacy endpoint)
router.put('/orders/:id/status', (req, res) => {
    const { status } = req.body;

    if (!['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'].includes(status)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid status'
        });
    }

    Order.updateStatus(req.params.id, status, (err, result) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Error updating order status'
            });
        }

        res.json({
            success: true,
            message: 'Order status updated successfully'
        });
    });
});

// Update payment status (legacy endpoint)
router.put('/orders/:id/payment-status', (req, res) => {
    const { payment_status } = req.body;

    if (!['unpaid', 'paid', 'pending', 'failed'].includes(payment_status)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid payment status'
        });
    }

    Order.updatePaymentStatus(req.params.id, payment_status, (err, result) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Error updating payment status'
            });
        }

        res.json({
            success: true,
            message: 'Payment status updated successfully'
        });
    });
});

// Get all transactions
router.get('/transactions', (req, res) => {
    Transaction.getAll((err, results) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Server error'
            });
        }

        res.json({
            success: true,
            transactions: results
        });
    });
});

// Update transaction status
router.put('/transactions/:id/status', (req, res) => {
    const { status } = req.body;

    if (!['pending', 'completed', 'failed'].includes(status)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid status'
        });
    }

    Transaction.updateStatus(req.params.id, status, (err, result) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Error updating transaction status'
            });
        }

        res.json({
            success: true,
            message: 'Transaction status updated successfully'
        });
    });
});

// ==========================================
// COMMISSION ROUTES
// ==========================================

// Get all commissions
router.get('/commissions', (req, res) => {
    Commission.getAll((err, results) => {
        if (err) return res.status(500).json({ success: false, message: 'Server error' });
        res.json({ success: true, commissions: results });
    });
});

// Get commission stats
router.get('/commissions/stats', (req, res) => {
    Commission.getAdminStats((err, results) => {
        if (err) return res.status(500).json({ success: false, message: 'Server error' });
        Commission.getMonthlyStats((err2, monthly) => {
            if (err2) return res.status(500).json({ success: false, message: 'Server error' });
            res.json({ success: true, stats: results[0], monthly: monthly });
        });
    });
});

// Settle a commission
router.put('/commissions/:id/settle', (req, res) => {
    Commission.settle(req.params.id, (err, result) => {
        if (err) return res.status(500).json({ success: false, message: 'Error settling commission' });
        Audit.create(req.user.id, 'commission_settled', JSON.stringify({ commission_id: req.params.id }), req.ip, null, () => {});
        res.json({ success: true, message: 'Commission settled successfully' });
    });
});

// Verify/confirm seller's GCash commission payment (admin confirms the payment is received)
router.put('/commissions/:id/verify-payment', (req, res) => {
    // Get the commission to check it's in 'paid' status
    const sql = 'SELECT * FROM commissions WHERE id = ? AND status = ?';
    db.query(sql, [req.params.id, 'paid'], (err, results) => {
        if (err) return res.status(500).json({ success: false, message: 'Server error' });
        if (!results || results.length === 0) {
            return res.status(404).json({ success: false, message: 'Commission not found or not in paid status' });
        }

        const commission = results[0];

        // Mark as settled (admin verified)
        Commission.settle(req.params.id, (err) => {
            if (err) return res.status(500).json({ success: false, message: 'Error confirming payment' });

            Audit.create(req.user.id, 'commission_payment_verified',
                JSON.stringify({
                    commission_id: req.params.id,
                    seller_id: commission.seller_id,
                    amount: commission.commission_amount,
                    gcash_reference: commission.gcash_reference
                }), req.ip, null, () => {});

            res.json({
                success: true,
                message: 'Commission payment verified! ₱' + parseFloat(commission.commission_amount).toFixed(2) + ' confirmed from seller. Ref: ' + (commission.gcash_reference || 'N/A'),
                commission: commission
            });
        });
    });
});

// Reject seller's GCash commission payment (send back to pending)
router.put('/commissions/:id/reject-payment', (req, res) => {
    const sql = 'SELECT * FROM commissions WHERE id = ? AND status = ?';
    db.query(sql, [req.params.id, 'paid'], (err, results) => {
        if (err) return res.status(500).json({ success: false, message: 'Server error' });
        if (!results || results.length === 0) {
            return res.status(404).json({ success: false, message: 'Commission not found or not in paid status' });
        }

        const commission = results[0];

        // Reset to pending and clear GCash reference
        const updateSql = "UPDATE commissions SET status = 'pending', gcash_reference = NULL WHERE id = ?";
        db.query(updateSql, [req.params.id], (err) => {
            if (err) return res.status(500).json({ success: false, message: 'Error rejecting payment' });

            Audit.create(req.user.id, 'commission_payment_rejected',
                JSON.stringify({
                    commission_id: req.params.id,
                    seller_id: commission.seller_id,
                    amount: commission.commission_amount,
                    gcash_reference: commission.gcash_reference
                }), req.ip, null, () => {});

            res.json({
                success: true,
                message: 'Commission payment rejected. Seller will need to re-submit.'
            });
        });
    });
});

// ==========================================
// SUB-ADMIN MANAGEMENT ROUTES
// ==========================================

// Create a sub-admin account
router.post('/sub-admins', async (req, res) => {
    try {
        const { username, email, password, full_name, phone } = req.body;

        if (!username || !email || !password) {
            return res.status(400).json({ success: false, message: 'Username, email and password are required' });
        }

        // Check if email exists
        User.findByEmail(email, async (err, results) => {
            if (err) return res.status(500).json({ success: false, message: 'Server error' });
            if (results.length > 0) return res.status(400).json({ success: false, message: 'Email already registered' });

            // Check if username exists
            User.findByUsername(username, async (err, results) => {
                if (err) return res.status(500).json({ success: false, message: 'Server error' });
                if (results.length > 0) return res.status(400).json({ success: false, message: 'Username already taken' });

                const salt = await bcrypt.genSalt(10);
                const hashedPassword = await bcrypt.hash(password, salt);

                const userData = {
                    username,
                    email,
                    password: hashedPassword,
                    role: 'sub_admin',
                    full_name: full_name || null,
                    phone: phone || null,
                    address: null
                };

                User.create(userData, (err, result) => {
                    if (err) return res.status(500).json({ success: false, message: 'Error creating sub-admin' });
                    
                    Audit.create(req.user.id, 'sub_admin_created', 
                        JSON.stringify({ sub_admin_id: result.insertId, username, email }), req.ip, null, () => {});

                    res.status(201).json({
                        success: true,
                        message: 'Sub-admin created successfully',
                        user_id: result.insertId
                    });
                });
            });
        });
    } catch (error) {
        console.error('Error creating sub-admin:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Get all sub-admins
router.get('/sub-admins', (req, res) => {
    User.getByRole('sub_admin', (err, results) => {
        if (err) return res.status(500).json({ success: false, message: 'Server error' });
        res.json({ success: true, sub_admins: results });
    });
});

// Assign fisherman to a sub-admin
router.put('/fishermen/:id/assign', (req, res) => {
    const { supervisor_id } = req.body;
    const fishermenId = req.params.id;

    if (!supervisor_id) {
        return res.status(400).json({ success: false, message: 'supervisor_id is required' });
    }

    // Verify the supervisor exists and is a sub_admin
    User.findById(supervisor_id, (err, results) => {
        if (err) return res.status(500).json({ success: false, message: 'Server error' });
        if (results.length === 0 || results[0].role !== 'sub_admin') {
            return res.status(400).json({ success: false, message: 'Invalid sub-admin ID' });
        }

        User.assignSupervisor(fishermenId, supervisor_id, (err, result) => {
            if (err) return res.status(500).json({ success: false, message: 'Error assigning supervisor' });
            if (result.affectedRows === 0) {
                return res.status(404).json({ success: false, message: 'Fisherman not found' });
            }

            Audit.create(req.user.id, 'fisherman_assigned_to_sub_admin',
                JSON.stringify({ fisherman_id: fishermenId, supervisor_id }), req.ip, null, () => {});

            res.json({ success: true, message: 'Fisherman assigned to sub-admin' });
        });
    });
});

// Unassign fisherman from sub-admin
router.put('/fishermen/:id/unassign', (req, res) => {
    const fishermenId = req.params.id;

    User.unassignSupervisor(fishermenId, (err, result) => {
        if (err) return res.status(500).json({ success: false, message: 'Error unassigning supervisor' });

        Audit.create(req.user.id, 'fisherman_unassigned_from_sub_admin',
            JSON.stringify({ fisherman_id: fishermenId }), req.ip, null, () => {});

        res.json({ success: true, message: 'Fisherman unassigned from sub-admin' });
    });
});

// Get fishermen by sub-admin
router.get('/sub-admins/:id/fishermen', (req, res) => {
    User.getBySupervisor(req.params.id, (err, results) => {
        if (err) return res.status(500).json({ success: false, message: 'Server error' });
        res.json({ success: true, fishermen: results });
    });
});

// ==========================================
// ADMIN GCASH SETTINGS (for receiving 3% commission)
// ==========================================

// Get admin's GCash settings
router.get('/gcash-settings', (req, res) => {
    User.findById(req.user.id, (err, results) => {
        if (err) return res.status(500).json({ success: false, message: 'Server error' });
        if (!results || results.length === 0) return res.status(404).json({ success: false, message: 'Admin not found' });

        const admin = results[0];
        res.json({
            success: true,
            gcash_number: admin.gcash_number || '',
            gcash_qr: admin.gcash_qr || '',
            full_name: admin.full_name || admin.username
        });
    });
});

// Update admin's GCash number
router.put('/gcash-settings', (req, res) => {
    const { gcash_number } = req.body;

    if (!gcash_number) {
        return res.status(400).json({ success: false, message: 'GCash number is required' });
    }

    const sql = 'UPDATE users SET gcash_number = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?';
    db.query(sql, [gcash_number.trim(), req.user.id], (err) => {
        if (err) return res.status(500).json({ success: false, message: 'Error updating GCash number' });

        Audit.create(req.user.id, 'admin_gcash_updated',
            JSON.stringify({ gcash_number: gcash_number.trim() }), req.ip, null, () => {});

        res.json({ success: true, message: 'GCash number updated successfully' });
    });
});

// Upload admin GCash QR code
const multer = require('multer');
const path = require('path');
const adminQRStorage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, path.join(__dirname, '..', 'uploads', 'gcash-qr'));
    },
    filename: function (req, file, cb) {
        cb(null, 'admin-' + req.user.id + '-' + Date.now() + path.extname(file.originalname));
    }
});
const adminQRUpload = multer({ storage: adminQRStorage, limits: { fileSize: 5 * 1024 * 1024 } });

router.post('/gcash-qr', adminQRUpload.single('qr_image'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ success: false, message: 'QR image file is required' });
    }

    const qrPath = '/uploads/gcash-qr/' + req.file.filename;
    const sql = 'UPDATE users SET gcash_qr = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?';
    db.query(sql, [qrPath, req.user.id], (err) => {
        if (err) return res.status(500).json({ success: false, message: 'Error uploading QR code' });

        Audit.create(req.user.id, 'admin_gcash_qr_uploaded',
            JSON.stringify({ qr_path: qrPath }), req.ip, null, () => {});

        res.json({ success: true, message: 'GCash QR code uploaded successfully', qr_path: qrPath });
    });
});

// Settle commission with GCash payout info
router.put('/commissions/:id/settle-with-gcash', (req, res) => {
    // First get the commission details
    const sql = 'SELECT c.*, u.gcash_number, u.gcash_qr FROM commissions c JOIN users u ON u.id = ? WHERE c.id = ?';
    db.query(sql, [req.user.id, req.params.id], (err, results) => {
        if (err) return res.status(500).json({ success: false, message: 'Server error' });
        if (!results || results.length === 0) return res.status(404).json({ success: false, message: 'Commission not found' });

        const commission = results[0];

        // Settle the commission
        Commission.settle(req.params.id, (err) => {
            if (err) return res.status(500).json({ success: false, message: 'Error settling commission' });

            Audit.create(req.user.id, 'commission_settled_gcash',
                JSON.stringify({
                    commission_id: req.params.id,
                    amount: commission.commission_amount,
                    gcash_number: commission.gcash_number
                }), req.ip, null, () => {});

            res.json({
                success: true,
                message: 'Commission settled! Amount of ₱' + parseFloat(commission.commission_amount).toFixed(2) + ' to be received via GCash.',
                commission_amount: commission.commission_amount,
                admin_gcash: commission.gcash_number || null
            });
        });
    });
});

module.exports = router;
