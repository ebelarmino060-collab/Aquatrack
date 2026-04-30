const db = require('../config/database');

class ProductRequest {
    static create(data, callback) {
        const sql = `INSERT INTO product_requests (product_id, buyer_id, seller_id, requested_qty, note, status)
                     VALUES (?, ?, ?, ?, ?, ?)`;
        db.query(sql, [
            data.product_id,
            data.buyer_id,
            data.seller_id,
            data.requested_qty,
            data.note || null,
            data.status || 'pending'
        ], callback);
    }

    static getBySeller(sellerId, callback) {
        const sql = `SELECT pr.*, p.name AS product_name, p.unit, p.image,
                            u.username AS buyer_name, u.email AS buyer_email
                     FROM product_requests pr
                     JOIN products p ON pr.product_id = p.id
                     JOIN users u ON pr.buyer_id = u.id
                     WHERE pr.seller_id = ?
                     ORDER BY pr.created_at DESC`;
        db.query(sql, [sellerId], callback);
    }

    static getByBuyer(buyerId, callback) {
        const sql = `SELECT pr.*, p.name AS product_name, p.unit, p.image,
                            u.username AS seller_name, u.email AS seller_email
                     FROM product_requests pr
                     JOIN products p ON pr.product_id = p.id
                     JOIN users u ON pr.seller_id = u.id
                     WHERE pr.buyer_id = ?
                     ORDER BY pr.created_at DESC`;
        db.query(sql, [buyerId], callback);
    }

    static approve(id, sellerId, callback) {
        const sql = `UPDATE product_requests
                     SET status = 'approved', updated_at = CURRENT_TIMESTAMP
                     WHERE id = ? AND seller_id = ? AND status = 'pending'`;
        db.query(sql, [id, sellerId], callback);
    }
}

module.exports = ProductRequest;
