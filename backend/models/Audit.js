const db = require('../config/database');

const Audit = {
    create: (user_id, action, details, ip_address, meta, callback) => {
        const sql = `INSERT INTO audit_trails (user_id, action, details, ip_address, meta) VALUES (?, ?, ?, ?, ?)`;
        const metaVal = meta ? JSON.stringify(meta) : null;
        db.query(sql, [user_id || null, action, details || null, ip_address || null, metaVal], (err, result) => {
            if (err) return callback(err);
            callback(null, result);
        });
    },

    getAll: (limit = 50, offset = 0, callback) => {
        const sql = `SELECT a.*, u.username, u.email FROM audit_trails a LEFT JOIN users u ON a.user_id = u.id ORDER BY a.created_at DESC LIMIT ? OFFSET ?`;
        db.query(sql, [parseInt(limit, 10), parseInt(offset, 10)], (err, results) => {
            if (err) return callback(err);
            callback(null, results);
        });
    }
};

module.exports = Audit;
