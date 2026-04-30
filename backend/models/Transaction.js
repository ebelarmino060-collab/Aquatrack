const db = require('../config/database');

class Transaction {
    // Create new transaction
    static create(transactionData, callback) {
        const transactionNumber = 'TXN-' + Date.now();
        const sql = `INSERT INTO transactions (order_id, transaction_number, amount, payment_method, status, notes) 
                     VALUES (?, ?, ?, ?, ?, ?)`;
        
        db.query(sql, [
            transactionData.order_id,
            transactionNumber,
            transactionData.amount,
            transactionData.payment_method,
            transactionData.status || 'pending',
            transactionData.notes || null
        ], callback);
    }

    // Get transaction by ID
    static findById(id, callback) {
        const sql = `SELECT t.*, o.order_number, o.customer_id
                     FROM transactions t
                     LEFT JOIN orders o ON t.order_id = o.id
                     WHERE t.id = ?`;
        db.query(sql, [id], callback);
    }

    // Get transaction by order ID
    static getByOrderId(orderId, callback) {
        const sql = 'SELECT * FROM transactions WHERE order_id = ?';
        db.query(sql, [orderId], callback);
    }

    // Get all transactions
    static getAll(callback) {
        const sql = `SELECT t.*, o.order_number, u.username as customer_name
                     FROM transactions t
                     LEFT JOIN orders o ON t.order_id = o.id
                     LEFT JOIN users u ON o.customer_id = u.id
                     ORDER BY t.transaction_date DESC`;
        db.query(sql, callback);
    }

    // Update transaction status
    static updateStatus(id, status, callback) {
        const sql = 'UPDATE transactions SET status = ? WHERE id = ?';
        db.query(sql, [status, id], callback);
    }

    // Update transaction by order ID
    static updateByOrder(orderId, updates, callback) {
        const fields = [];
        const values = [];

        if (updates.status) {
            fields.push('status = ?');
            values.push(updates.status);
        }
        if (updates.transaction_number) {
            fields.push('transaction_number = ?');
            values.push(updates.transaction_number);
        }
        if (updates.notes) {
            fields.push('notes = ?');
            values.push(updates.notes);
        }

        if (fields.length === 0) {
            return callback(null, { affectedRows: 0 });
        }

        values.push(orderId);
        const sql = `UPDATE transactions SET ${fields.join(', ')} WHERE order_id = ?`;
        db.query(sql, values, callback);
    }

    // Get transaction statistics
    static getStats(callback) {
        const sql = `SELECT 
                     COUNT(*) as total_transactions,
                     SUM(CASE WHEN status = 'completed' THEN amount ELSE 0 END) as total_revenue,
                     SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_count,
                     SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed_count
                     FROM transactions`;
        db.query(sql, callback);
    }
}

module.exports = Transaction;
