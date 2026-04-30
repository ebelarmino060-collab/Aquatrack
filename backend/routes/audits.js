const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const Audit = require('../models/Audit');

// Create an audit entry (authenticated users)
router.post('/', authMiddleware, (req, res) => {
    const userId = req.user ? req.user.id : null;
    const action = req.body.action || 'unknown';
    const details = req.body.details ? JSON.stringify(req.body.details) : req.body.details || null;
    const ip = req.ip || req.connection && req.connection.remoteAddress || null;
    const meta = req.body.meta || null;

    Audit.create(userId, action, details, ip, meta, (err, result) => {
        if (err) {
            return res.status(500).json({ success: false, message: 'Error recording audit' });
        }

        res.status(201).json({ success: true, message: 'Audit recorded' });
    });
});

// Admin: get audit entries (paginated)
router.get('/', authMiddleware, roleCheck('admin'), (req, res) => {
    const page = parseInt(req.query.page, 10) || 1;
    const per_page = parseInt(req.query.per_page, 10) || 50;
    const offset = (page - 1) * per_page;

    Audit.getAll(per_page, offset, (err, results) => {
        if (err) {
            return res.status(500).json({ success: false, message: 'Error fetching audits' });
        }

        res.json({ success: true, audits: results });
    });
});

// Authenticated user: get own audit entries
router.get('/mine', authMiddleware, (req, res) => {
    const userId = req.user.id;
    const page = parseInt(req.query.page, 10) || 1;
    const per_page = parseInt(req.query.per_page, 10) || 50;
    const offset = (page - 1) * per_page;

    // Simple query to get user's audits
    Audit.getAll(per_page, offset, (err, results) => {
        if (err) {
            return res.status(500).json({ success: false, message: 'Error fetching audits' });
        }

        // Filter server-side for the user
        const filtered = results.filter(r => r.user_id === userId);
        res.json({ success: true, audits: filtered });
    });
});

module.exports = router;
