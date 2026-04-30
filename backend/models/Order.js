const db = require('../config/database');

class Order {
    // Create new order
    static create(orderData, callback) {
        const orderNumber = 'ORD-' + Date.now();
        const sql = `INSERT INTO orders (customer_id, order_number, total_amount, payment_method, shipping_address, contact_number, notes) 
                     VALUES (?, ?, ?, ?, ?, ?, ?)`;
        
        db.query(sql, [
            orderData.customer_id,
            orderNumber,
            orderData.total_amount,
            orderData.payment_method || null,
            orderData.shipping_address || null,
            orderData.contact_number || null,
            orderData.notes || null
        ], callback);
    }

    // Create order items
    static createItems(orderItems, callback) {
        const sql = `INSERT INTO order_items (order_id, product_id, quantity, price, subtotal) 
                     VALUES ?`;
        
        const values = orderItems.map(item => [
            item.order_id,
            item.product_id,
            item.quantity,
            item.price,
            item.subtotal
        ]);
        
        db.query(sql, [values], callback);
    }

    // Get order by ID
    static findById(id, callback) {
        const sql = `SELECT o.*, u.username as customer_name, u.email as customer_email, u.phone as customer_phone
                     FROM orders o 
                     LEFT JOIN users u ON o.customer_id = u.id 
                     WHERE o.id = ?`;
        db.query(sql, [id], callback);
    }

    // Get order with items
    static getWithItems(orderId, callback) {
        const sql = `SELECT oi.*, p.name as product_name, p.image as product_image
                     FROM order_items oi
                     LEFT JOIN products p ON oi.product_id = p.id
                     WHERE oi.order_id = ?`;
        db.query(sql, [orderId], callback);
    }

    // Get all orders
    static getAll(callback) {
        const sql = `SELECT o.*, u.username as customer_name 
                     FROM orders o 
                     LEFT JOIN users u ON o.customer_id = u.id 
                     ORDER BY o.created_at DESC`;
        db.query(sql, callback);
    }

    // Get orders by customer
    static getByCustomer(customerId, callback) {
        const sql = `SELECT * FROM orders WHERE customer_id = ? ORDER BY created_at DESC`;
        db.query(sql, [customerId], callback);
    }

    // Get orders by status
    static getByStatus(status, callback) {
        const sql = `SELECT o.*, u.username as customer_name 
                     FROM orders o 
                     LEFT JOIN users u ON o.customer_id = u.id 
                     WHERE o.status = ?
                     ORDER BY o.created_at DESC`;
        db.query(sql, [status], callback);
    }

    // Get orders containing products from a specific seller
    static getBySeller(sellerId, callback) {
        const sql = `SELECT DISTINCT o.*, u.username as customer_name, u.email as customer_email, u.phone as customer_phone
                     FROM orders o
                     JOIN order_items oi ON o.id = oi.order_id
                     JOIN products p ON oi.product_id = p.id
                     LEFT JOIN users u ON o.customer_id = u.id
                     WHERE p.seller_id = ?
                     ORDER BY o.created_at DESC`;
        db.query(sql, [sellerId], callback);
    }

    // Get order items for a specific seller within an order
    static getSellerItems(orderId, sellerId, callback) {
        const sql = `SELECT oi.*, p.name as product_name, p.image as product_image, p.unit
                     FROM order_items oi
                     JOIN products p ON oi.product_id = p.id
                     WHERE oi.order_id = ? AND p.seller_id = ?`;
        db.query(sql, [orderId, sellerId], callback);
    }

    // Update order status
    static updateStatus(id, status, callback) {
        const sql = 'UPDATE orders SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?';
        db.query(sql, [status, id], callback);
    }

    // Update payment status
    static updatePaymentStatus(id, paymentStatus, callback) {
        const sql = 'UPDATE orders SET payment_status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?';
        db.query(sql, [paymentStatus, id], callback);
    }

    // Delete order
    static delete(id, callback) {
        const sql = 'DELETE FROM orders WHERE id = ?';
        db.query(sql, [id], callback);
    }

    // Get order statistics
    static getStats(callback) {
        const sql = `SELECT 
                     COUNT(*) as total_orders,
                     SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_orders,
                     SUM(CASE WHEN status = 'delivered' THEN 1 ELSE 0 END) as delivered_orders,
                     SUM(total_amount) as total_revenue
                     FROM orders`;
        db.query(sql, callback);
    }
}

module.exports = Order;
