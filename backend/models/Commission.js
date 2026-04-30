const db = require('../config/database');

const COMMISSION_RATE = 0.03; // 3% admin commission

class Commission {
    // Create commission record when order is delivered
    static create(data, callback) {
        const sql = `INSERT INTO commissions (order_id, seller_id, order_total, seller_amount, commission_amount, commission_rate, status)
                     VALUES (?, ?, ?, ?, ?, ?, 'pending')`;
        db.query(sql, [
            data.order_id,
            data.seller_id,
            data.order_total,
            data.seller_amount,
            data.commission_amount,
            data.commission_rate || COMMISSION_RATE
        ], callback);
    }

    // Create commissions for all sellers in an order
    static createForOrder(orderId, callback) {
        // Get order items grouped by seller with totals
        const sql = `
            SELECT 
                p.seller_id,
                SUM(oi.subtotal) as seller_total
            FROM order_items oi
            JOIN products p ON oi.product_id = p.id
            WHERE oi.order_id = ?
            GROUP BY p.seller_id
        `;
        db.query(sql, [orderId], (err, sellers) => {
            if (err) return callback(err);
            if (!sellers || sellers.length === 0) return callback(null, []);

            let completed = 0;
            const results = [];
            sellers.forEach(seller => {
                const commissionAmount = parseFloat((seller.seller_total * COMMISSION_RATE).toFixed(2));
                const sellerAmount = parseFloat((seller.seller_total - commissionAmount).toFixed(2));

                const data = {
                    order_id: orderId,
                    seller_id: seller.seller_id,
                    order_total: seller.seller_total,
                    seller_amount: sellerAmount,
                    commission_amount: commissionAmount,
                    commission_rate: COMMISSION_RATE
                };

                Commission.create(data, (err, result) => {
                    completed++;
                    if (!err) results.push({ ...data, id: result.insertId });
                    if (completed === sellers.length) {
                        callback(null, results);
                    }
                });
            });
        });
    }

    // Check if commission already exists for an order
    static existsForOrder(orderId, callback) {
        const sql = 'SELECT COUNT(*) as count FROM commissions WHERE order_id = ?';
        db.query(sql, [orderId], (err, results) => {
            if (err) return callback(err);
            callback(null, results[0].count > 0);
        });
    }

    // Get all commissions (admin view)
    static getAll(callback) {
        const sql = `
            SELECT c.*, 
                   u.full_name as seller_name, u.username as seller_username,
                   o.order_number, o.status as order_status, o.payment_status,
                   o.payment_method, o.created_at as order_date
            FROM commissions c
            JOIN users u ON c.seller_id = u.id
            JOIN orders o ON c.order_id = o.id
            ORDER BY c.created_at DESC
        `;
        db.query(sql, callback);
    }

    // Get commissions by seller
    static getBySeller(sellerId, callback) {
        const sql = `
            SELECT c.*, 
                   o.order_number, o.status as order_status, o.payment_status,
                   o.payment_method, o.created_at as order_date
            FROM commissions c
            JOIN orders o ON c.order_id = o.id
            WHERE c.seller_id = ?
            ORDER BY c.created_at DESC
        `;
        db.query(sql, [sellerId], callback);
    }

    // Get commission summary stats (admin)
    static getAdminStats(callback) {
        const sql = `
            SELECT 
                COUNT(*) as total_records,
                COALESCE(SUM(order_total), 0) as total_sales,
                COALESCE(SUM(commission_amount), 0) as total_commission,
                COALESCE(SUM(seller_amount), 0) as total_seller_earnings,
                COALESCE(SUM(CASE WHEN status = 'pending' THEN commission_amount ELSE 0 END), 0) as pending_commission,
                COALESCE(SUM(CASE WHEN status = 'paid' THEN commission_amount ELSE 0 END), 0) as paid_commission,
                COALESCE(SUM(CASE WHEN status = 'settled' THEN commission_amount ELSE 0 END), 0) as settled_commission,
                COUNT(CASE WHEN status = 'paid' THEN 1 END) as paid_count,
                COUNT(DISTINCT seller_id) as total_sellers,
                COUNT(DISTINCT order_id) as total_orders
            FROM commissions
            WHERE status != 'cancelled'
        `;
        db.query(sql, callback);
    }

    // Get seller earnings summary
    static getSellerStats(sellerId, callback) {
        const sql = `
            SELECT 
                COUNT(*) as total_orders,
                COALESCE(SUM(order_total), 0) as total_sales,
                COALESCE(SUM(seller_amount), 0) as total_earnings,
                COALESCE(SUM(commission_amount), 0) as total_commission_paid,
                COALESCE(SUM(CASE WHEN status = 'pending' THEN seller_amount ELSE 0 END), 0) as pending_earnings,
                COALESCE(SUM(CASE WHEN status = 'settled' THEN seller_amount ELSE 0 END), 0) as settled_earnings
            FROM commissions
            WHERE seller_id = ? AND status != 'cancelled'
        `;
        db.query(sql, [sellerId], callback);
    }

    // Settle a commission
    static settle(id, callback) {
        const sql = "UPDATE commissions SET status = 'settled', settled_at = CURRENT_TIMESTAMP WHERE id = ?";
        db.query(sql, [id], callback);
    }

    // Cancel commissions for an order
    static cancelByOrder(orderId, callback) {
        const sql = "UPDATE commissions SET status = 'cancelled' WHERE order_id = ?";
        db.query(sql, [orderId], callback);
    }

    // Get monthly stats for admin chart
    static getMonthlyStats(callback) {
        const sql = `
            SELECT 
                DATE_FORMAT(created_at, '%Y-%m') as month,
                SUM(order_total) as total_sales,
                SUM(commission_amount) as total_commission,
                SUM(seller_amount) as total_seller_earnings,
                COUNT(*) as order_count
            FROM commissions
            WHERE status != 'cancelled'
            GROUP BY DATE_FORMAT(created_at, '%Y-%m')
            ORDER BY month DESC
            LIMIT 12
        `;
        db.query(sql, callback);
    }
}

module.exports = Commission;
