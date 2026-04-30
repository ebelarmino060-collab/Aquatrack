const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Transaction = require('../models/Transaction');
const Audit = require('../models/Audit');
const Commission = require('../models/Commission');
const db = require('../config/database');
const { sendOrderNotificationToSeller } = require('../config/mailer');

// Create order (customer only)
router.post('/', authMiddleware, roleCheck('customer'), (req, res) => {
    const { items, payment_method, shipping_address, contact_number, notes } = req.body;

    // Calculate total
    let totalAmount = 0;
    items.forEach(item => {
        totalAmount += item.quantity * item.price;
    });

    const orderData = {
        customer_id: req.user.id,
        total_amount: totalAmount,
        payment_method,
        shipping_address,
        contact_number,
        notes
    };

    // Create order
    Order.create(orderData, (err, result) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Error creating order'
            });
        }

        const orderId = result.insertId;

        // Prepare order items
        const orderItems = items.map(item => ({
            order_id: orderId,
            product_id: item.product_id,
            quantity: item.quantity,
            price: item.price,
            subtotal: item.quantity * item.price
        }));

        // Create order items
        Order.createItems(orderItems, (err, itemResult) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: 'Error creating order items'
                });
            }

            // Update product quantities
            items.forEach(item => {
                Product.findById(item.product_id, (err, productResults) => {
                    if (!err && productResults.length > 0) {
                        const newQuantity = productResults[0].quantity - item.quantity;
                        Product.updateQuantity(item.product_id, newQuantity);
                        
                        if (newQuantity <= 0) {
                            Product.updateStatus(item.product_id, 'sold');
                        }
                    }
                });
            });

            // Create transaction
            const transactionData = {
                order_id: orderId,
                amount: totalAmount,
                payment_method,
                status: 'pending'
            };

            Transaction.create(transactionData, (err, txnResult) => {
                    // Record audit for order creation
                    Audit.create(req.user.id, 'order_created', JSON.stringify({ order_id: orderId, total: totalAmount }), req.ip, null, () => {});
                res.status(201).json({
                    success: true,
                    message: 'Order created successfully',
                    order_id: orderId
                });

                // Send email notifications to sellers (non-blocking)
                notifySellersForOrder(orderId, req.user.id, payment_method, shipping_address, contact_number, notes);
            });
        });
    });
});

// Helper: send email notifications to all sellers in an order
// Called ONLY after order is successfully saved in database
function notifySellersForOrder(orderId, customerId, paymentMethod, shippingAddress, contactNumber, notes) {
    // Query complete order details from DB including seller emails from registration
    const sql = `
        SELECT o.id AS order_id, o.order_number, o.created_at AS order_date,
               oi.quantity, oi.price, oi.subtotal,
               p.name AS product_name, p.unit,
               seller.id AS seller_id, seller.email AS seller_email, seller.full_name AS seller_name,
               customer.full_name AS buyer_name
        FROM orders o
        JOIN order_items oi ON oi.order_id = o.id
        JOIN products p ON oi.product_id = p.id
        JOIN users seller ON p.seller_id = seller.id
        JOIN users customer ON o.customer_id = customer.id
        WHERE o.id = ?
    `;

    db.query(sql, [orderId], (err, rows) => {
        if (err) {
            console.error('❌ Email notification DB query failed:', err.message);
            return;
        }
        if (!rows || rows.length === 0) {
            console.warn('⚠️ No order items found for email notification — Order #' + orderId);
            return;
        }

        // Group items by seller (one email per seller)
        const sellerMap = {};
        rows.forEach(row => {
            if (!sellerMap[row.seller_id]) {
                sellerMap[row.seller_id] = {
                    sellerEmail: row.seller_email,
                    sellerName: row.seller_name,
                    buyerName: row.buyer_name,
                    orderId: row.order_id,
                    orderNumber: row.order_number,
                    orderDate: row.order_date,
                    items: [],
                    totalPrice: 0
                };
            }
            sellerMap[row.seller_id].items.push({
                name: row.product_name,
                quantity: row.quantity,
                unit: row.unit,
                price: row.price,
                subtotal: row.subtotal
            });
            sellerMap[row.seller_id].totalPrice += parseFloat(row.subtotal);
        });

        // Send email to each seller using their registered Gmail
        Object.values(sellerMap).forEach(seller => {
            sendOrderNotificationToSeller({
                sellerEmail: seller.sellerEmail,
                sellerName: seller.sellerName,
                buyerName: seller.buyerName,
                orderId: seller.orderId,
                orderNumber: seller.orderNumber,
                orderDate: seller.orderDate,
                items: seller.items,
                totalPrice: seller.totalPrice,
                paymentMethod: paymentMethod,
                shippingAddress: shippingAddress,
                contactNumber: contactNumber,
                notes: notes
            });
        });
    });
}

// Get customer's orders (enriched with items)
router.get('/my-orders', authMiddleware, roleCheck('customer'), (req, res) => {
    Order.getByCustomer(req.user.id, (err, results) => {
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

// ==========================================
// SELLER EARNINGS ROUTES (must be before /:id)
// ==========================================

// Get seller's earnings/commissions
router.get('/seller/my-earnings', authMiddleware, roleCheck('fishermen'), (req, res) => {
    Commission.getBySeller(req.user.id, (err, results) => {
        if (err) return res.status(500).json({ success: false, message: 'Server error' });
        res.json({ success: true, commissions: results });
    });
});

// Get seller earnings stats
router.get('/seller/my-earnings/stats', authMiddleware, roleCheck('fishermen'), (req, res) => {
    Commission.getSellerStats(req.user.id, (err, results) => {
        if (err) return res.status(500).json({ success: false, message: 'Server error' });
        res.json({ success: true, stats: results[0] });
    });
});

// ==========================================
// SELLER ORDER MANAGEMENT ROUTES (must be before /:id)
// ==========================================

// Get all orders containing seller's products
router.get('/seller/orders', authMiddleware, roleCheck('fishermen'), (req, res) => {
    Order.getBySeller(req.user.id, (err, results) => {
        if (err) return res.status(500).json({ success: false, message: 'Server error' });
        if (!results.length) return res.json({ success: true, orders: [] });

        // Enrich each order with seller's items
        const orderIds = results.map(o => o.id);
        const sql = `SELECT oi.*, oi.order_id, p.name, p.image, p.unit
                     FROM order_items oi
                     JOIN products p ON oi.product_id = p.id
                     WHERE p.seller_id = ? AND oi.order_id IN (?)`;
        db.query(sql, [req.user.id, orderIds], (err2, items) => {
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

// Get specific order details for seller
router.get('/seller/orders/:id', authMiddleware, roleCheck('fishermen'), (req, res) => {
    Order.findById(req.params.id, (err, results) => {
        if (err) return res.status(500).json({ success: false, message: 'Server error' });
        if (results.length === 0) return res.status(404).json({ success: false, message: 'Order not found' });

        const order = results[0];

        // Get only the seller's items in this order
        Order.getSellerItems(req.params.id, req.user.id, (err, items) => {
            if (err) return res.status(500).json({ success: false, message: 'Server error' });
            if (items.length === 0) return res.status(403).json({ success: false, message: 'No products of yours in this order' });

            res.json({ success: true, order: order, items: items });
        });
    });
});

// Seller update order status
router.put('/seller/orders/:id/status', authMiddleware, roleCheck('fishermen'), (req, res) => {
    const { status } = req.body;

    if (!['processing', 'shipped', 'delivered', 'cancelled'].includes(status)) {
        return res.status(400).json({ success: false, message: 'Invalid status. Allowed: processing, shipped, delivered, cancelled' });
    }

    // Verify seller has products in this order
    Order.getSellerItems(req.params.id, req.user.id, (err, items) => {
        if (err) return res.status(500).json({ success: false, message: 'Server error' });
        if (items.length === 0) return res.status(403).json({ success: false, message: 'Not authorized to update this order' });

        Order.updateStatus(req.params.id, status, (err, result) => {
            if (err) return res.status(500).json({ success: false, message: 'Error updating order status' });

            // Auto-create commissions when seller marks delivered
            if (status === 'delivered') {
                Commission.existsForOrder(req.params.id, (err, exists) => {
                    if (!err && !exists) {
                        Commission.createForOrder(req.params.id, () => {});
                    }
                });
            }

            res.json({ success: true, message: 'Order status updated successfully' });
        });
    });
});

// Seller update payment status
router.put('/seller/orders/:id/payment', authMiddleware, roleCheck('fishermen'), (req, res) => {
    const { payment_status } = req.body;

    if (!['pending', 'paid', 'failed'].includes(payment_status)) {
        return res.status(400).json({ success: false, message: 'Invalid payment status' });
    }

    // Verify seller has products in this order
    Order.getSellerItems(req.params.id, req.user.id, (err, items) => {
        if (err) return res.status(500).json({ success: false, message: 'Server error' });
        if (items.length === 0) return res.status(403).json({ success: false, message: 'Not authorized to update this order' });

        Order.updatePaymentStatus(req.params.id, payment_status, (err, result) => {
            if (err) return res.status(500).json({ success: false, message: 'Error updating payment status' });
            res.json({ success: true, message: 'Payment status updated successfully' });
        });
    });
});



// Get order details
router.get('/:id', authMiddleware, (req, res) => {
    Order.findById(req.params.id, (err, results) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Server error'
            });
        }

        if (results.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        const order = results[0];

        // Check authorization - allow admin, the customer, or a seller with products in the order
        if (req.user.role === 'admin' || order.customer_id === req.user.id) {
            // Admin or customer - show all items
            Order.getWithItems(req.params.id, (err, items) => {
                if (err) {
                    return res.status(500).json({
                        success: false,
                        message: 'Server error'
                    });
                }

                res.json({
                    success: true,
                    order: order,
                    items: items
                });
            });
        } else if (req.user.role === 'fishermen') {
            // Seller - check if they have products in this order
            Order.getSellerItems(req.params.id, req.user.id, (err, items) => {
                if (err) return res.status(500).json({ success: false, message: 'Server error' });
                if (items.length === 0) return res.status(403).json({ success: false, message: 'Not authorized' });

                res.json({
                    success: true,
                    order: order,
                    items: items
                });
            });
        } else {
            return res.status(403).json({
                success: false,
                message: 'Not authorized'
            });
        }
    });
});

// Get transaction details for an order
router.get('/:id/transaction', authMiddleware, (req, res) => {
    Order.findById(req.params.id, (err, results) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Server error'
            });
        }

        if (results.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        const order = results[0];

        // Check authorization
        if (req.user.role !== 'admin' && order.customer_id !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized'
            });
        }

        // Get transaction details
        Transaction.getByOrderId(req.params.id, (err, txnResults) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: 'Server error'
                });
            }

            if (txnResults.length === 0) {
                return res.json({
                    success: true,
                    transaction: null
                });
            }

            res.json({
                success: true,
                transaction: txnResults[0]
            });
        });
    });
});

// Cancel order (customer only - if pending)
router.put('/:id/cancel', authMiddleware, roleCheck('customer'), (req, res) => {
    Order.findById(req.params.id, (err, results) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Server error'
            });
        }

        if (results.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        const order = results[0];

        if (order.customer_id !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized'
            });
        }

        if (order.status !== 'pending') {
            return res.status(400).json({
                success: false,
                message: 'Cannot cancel order in current status'
            });
        }

        Order.updateStatus(req.params.id, 'cancelled', (err, result) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: 'Error cancelling order'
                });
            }

            res.json({
                success: true,
                message: 'Order cancelled successfully'
            });
                // Record audit for order cancellation
                Audit.create(req.user.id, 'order_cancelled', JSON.stringify({ order_id: req.params.id }), req.ip, null, () => {});
        });
    });
});

module.exports = router;
