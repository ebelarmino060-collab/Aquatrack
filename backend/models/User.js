const db = require('../config/database');

class User {
    // Create new user
    static create(userData, callback) {
        const sql = `INSERT INTO users (username, email, password, role, full_name, phone, address, supervisor_id, email_verified) 
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;
        
        db.query(sql, [
            userData.username,
            userData.email,
            userData.password,
            userData.role || 'customer',
            userData.full_name || null,
            userData.phone || null,
            userData.address || null,
            userData.supervisor_id || null,
            userData.email_verified || 0
        ], callback);
    }

    // Find user by ID
    static findById(id, callback) {
        const sql = 'SELECT id, username, email, role, full_name, phone, address, gcash_number, gcash_qr, profile_image, status, supervisor_id, created_at FROM users WHERE id = ?';
        db.query(sql, [id], callback);
    }

    // Find user by email
    static findByEmail(email, callback) {
        const sql = 'SELECT * FROM users WHERE email = ?';
        db.query(sql, [email], callback);
    }

    // Find user by username
    static findByUsername(username, callback) {
        const sql = 'SELECT * FROM users WHERE username = ?';
        db.query(sql, [username], callback);
    }

    // Get all users
    static getAll(callback) {
        const sql = `SELECT u.id, u.username, u.email, u.role, u.full_name, u.phone, u.status, u.supervisor_id, u.created_at,
                            s.username as supervisor_name
                     FROM users u
                     LEFT JOIN users s ON u.supervisor_id = s.id
                     ORDER BY u.created_at DESC`;
        db.query(sql, callback);
    }

    // Get users by role
    static getByRole(role, callback) {
        const sql = `SELECT u.id, u.username, u.email, u.role, u.full_name, u.phone, u.status, u.supervisor_id, u.created_at,
                            s.username as supervisor_name
                     FROM users u
                     LEFT JOIN users s ON u.supervisor_id = s.id
                     WHERE u.role = ?
                     ORDER BY u.created_at DESC`;
        db.query(sql, [role], callback);
    }

    // Get fishermen by supervisor
    static getBySupervisor(supervisorId, callback) {
        const sql = `SELECT id, username, email, role, full_name, phone, status, supervisor_id, created_at
                     FROM users WHERE supervisor_id = ? AND role = 'fishermen'
                     ORDER BY created_at DESC`;
        db.query(sql, [supervisorId], callback);
    }

    // Assign supervisor to a fisherman
    static assignSupervisor(userId, supervisorId, callback) {
        const sql = 'UPDATE users SET supervisor_id = ? WHERE id = ? AND role = \'fishermen\'';
        db.query(sql, [supervisorId, userId], callback);
    }

    // Unassign supervisor from a fisherman
    static unassignSupervisor(userId, callback) {
        const sql = 'UPDATE users SET supervisor_id = NULL WHERE id = ?';
        db.query(sql, [userId], callback);
    }

    // Update user
    static update(id, userData, callback) {
        const sql = `UPDATE users SET 
                     full_name = ?, 
                     phone = ?, 
                     address = ?,
                     updated_at = CURRENT_TIMESTAMP
                     WHERE id = ?`;
        
        db.query(sql, [
            userData.full_name,
            userData.phone,
            userData.address,
            id
        ], callback);
    }

    // Update user status
    static updateStatus(id, status, callback) {
        const sql = 'UPDATE users SET status = ? WHERE id = ?';
        db.query(sql, [status, id], callback);
    }

    // Delete user
    static delete(id, callback) {
        const sql = 'DELETE FROM users WHERE id = ?';
        db.query(sql, [id], callback);
    }

    // Count users by role
    static countByRole(role, callback) {
        const sql = 'SELECT COUNT(*) as count FROM users WHERE role = ?';
        db.query(sql, [role], callback);
    }

    // Find user by email verification token
    static findByEmailVerificationToken(token, callback) {
        const sql = 'SELECT * FROM users WHERE email_verification_token = ? AND email_verification_expires > NOW()';
        db.query(sql, [token], callback);
    }

    // Find user by password reset token
    static findByResetPasswordToken(token, callback) {
        const sql = 'SELECT * FROM users WHERE reset_password_token = ? AND reset_password_expires > NOW()';
        db.query(sql, [token], callback);
    }

    // Update email verification token
    static updateVerificationToken(userId, token, expiresAt, callback) {
        const sql = 'UPDATE users SET email_verification_token = ?, email_verification_expires = ? WHERE id = ?';
        db.query(sql, [token, expiresAt, userId], callback);
    }

    // Verify email
    static verifyEmail(userId, callback) {
        const sql = 'UPDATE users SET email_verified = TRUE, email_verification_token = NULL, email_verification_expires = NULL WHERE id = ?';
        db.query(sql, [userId], callback);
    }

    // Update password reset token
    static updateResetPasswordToken(userId, token, expiresAt, callback) {
        const sql = 'UPDATE users SET reset_password_token = ?, reset_password_expires = ? WHERE id = ?';
        db.query(sql, [token, expiresAt, userId], callback);
    }

    // Reset password
    static resetPassword(userId, hashedPassword, callback) {
        const sql = 'UPDATE users SET password = ?, reset_password_token = NULL, reset_password_expires = NULL WHERE id = ?';
        db.query(sql, [hashedPassword, userId], callback);
    }
}

module.exports = User;
