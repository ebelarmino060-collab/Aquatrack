const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const User = require('../models/User');
const Audit = require('../models/Audit');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure multer for GCash QR uploads
const qrStorage = multer.diskStorage({
    destination: function(req, file, cb) {
        const dir = path.join(__dirname, '..', 'uploads', 'gcash-qr');
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        cb(null, dir);
    },
    filename: function(req, file, cb) {
        const ext = path.extname(file.originalname);
        cb(null, 'qr-' + req.user.id + '-' + Date.now() + ext);
    }
});
const uploadQr = multer({
    storage: qrStorage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: function(req, file, cb) {
        const allowed = /jpeg|jpg|png|gif|webp/;
        const ext = allowed.test(path.extname(file.originalname).toLowerCase());
        const mime = allowed.test(file.mimetype);
        if (ext && mime) return cb(null, true);
        cb(new Error('Only image files are allowed'));
    }
});

// Get current user profile
router.get('/profile', authMiddleware, (req, res) => {
    User.findById(req.user.id, (err, results) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Server error'
            });
        }

        if (results.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.json({
            success: true,
            user: results[0]
        });
    });
});

// Update user profile
router.put('/profile', authMiddleware, (req, res) => {
    const { full_name, phone, address } = req.body;
    
    const userData = {
        full_name,
        phone,
        address
    };

    User.update(req.user.id, userData, (err, result) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Error updating profile'
            });
        }

        res.json({
            success: true,
            message: 'Profile updated successfully'
        });
    });
});

// Get user by ID (Admin only)
router.get('/:id', authMiddleware, roleCheck('admin'), (req, res) => {
    User.findById(req.params.id, (err, results) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Server error'
            });
        }

        if (results.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.json({
            success: true,
            user: results[0]
        });
    });
});

// ==========================================
// SELLER GCASH SETTINGS
// ==========================================

// Get seller's GCash settings
router.get('/gcash-settings', authMiddleware, roleCheck('fishermen'), (req, res) => {
    const sql = 'SELECT gcash_number, gcash_qr FROM users WHERE id = ?';
    const db = require('../config/database');
    db.query(sql, [req.user.id], (err, results) => {
        if (err) return res.status(500).json({ success: false, message: 'Server error' });
        if (!results || results.length === 0) return res.status(404).json({ success: false, message: 'User not found' });
        res.json({
            success: true,
            gcash_number: results[0].gcash_number || '',
            gcash_qr: results[0].gcash_qr || ''
        });
    });
});

// Update seller's GCash number
router.put('/gcash-settings', authMiddleware, roleCheck('fishermen'), (req, res) => {
    const { gcash_number } = req.body;
    const db = require('../config/database');

    if (gcash_number && !/^(09|\+639)\d{9}$/.test(gcash_number.replace(/\s/g, ''))) {
        return res.status(400).json({ success: false, message: 'Invalid GCash number format. Use 09XXXXXXXXX or +639XXXXXXXXX' });
    }

    const sql = 'UPDATE users SET gcash_number = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?';
    db.query(sql, [gcash_number || null, req.user.id], (err) => {
        if (err) return res.status(500).json({ success: false, message: 'Error updating GCash number' });

        Audit.create(req.user.id, 'gcash_settings_updated', JSON.stringify({ gcash_number }), req.ip, null, () => {});

        res.json({ success: true, message: 'GCash number updated successfully' });
    });
});

// Upload seller's GCash QR code image
router.post('/gcash-qr', authMiddleware, roleCheck('fishermen'), uploadQr.single('gcash_qr'), (req, res) => {
    if (!req.file) return res.status(400).json({ success: false, message: 'No QR image uploaded' });

    const qrPath = '/uploads/gcash-qr/' + req.file.filename;
    const db = require('../config/database');

    // Delete old QR file if exists
    const getOldSql = 'SELECT gcash_qr FROM users WHERE id = ?';
    db.query(getOldSql, [req.user.id], (err, results) => {
        if (!err && results && results[0] && results[0].gcash_qr) {
            const oldPath = path.join(__dirname, '..', results[0].gcash_qr);
            if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
        }

        const sql = 'UPDATE users SET gcash_qr = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?';
        db.query(sql, [qrPath, req.user.id], (err) => {
            if (err) return res.status(500).json({ success: false, message: 'Error saving QR code' });

            Audit.create(req.user.id, 'gcash_qr_uploaded', JSON.stringify({ qr_path: qrPath }), req.ip, null, () => {});

            res.json({ success: true, message: 'GCash QR code uploaded successfully', gcash_qr: qrPath });
        });
    });
});

// Delete seller's GCash QR code
router.delete('/gcash-qr', authMiddleware, roleCheck('fishermen'), (req, res) => {
    const db = require('../config/database');

    const getOldSql = 'SELECT gcash_qr FROM users WHERE id = ?';
    db.query(getOldSql, [req.user.id], (err, results) => {
        if (!err && results && results[0] && results[0].gcash_qr) {
            const oldPath = path.join(__dirname, '..', results[0].gcash_qr);
            if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
        }

        const sql = 'UPDATE users SET gcash_qr = NULL, updated_at = CURRENT_TIMESTAMP WHERE id = ?';
        db.query(sql, [req.user.id], (err) => {
            if (err) return res.status(500).json({ success: false, message: 'Error removing QR code' });
            res.json({ success: true, message: 'GCash QR code removed' });
        });
    });
});

module.exports = router;
