const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const DtiPrice = require('../models/DtiPrice');

// Get all DTI prices (public)
router.get('/', (req, res) => {
    DtiPrice.getAll((err, results) => {
        if (err) {
            return res.status(500).json({ success: false, message: 'Server error' });
        }
        res.json({ success: true, prices: results });
    });
});

// Get categories (public)
router.get('/categories', (req, res) => {
    DtiPrice.getCategories((err, results) => {
        if (err) {
            return res.status(500).json({ success: false, message: 'Server error' });
        }
        res.json({ success: true, categories: results.map(r => r.category) });
    });
});

// Search DTI prices (public)
router.get('/search/:term', (req, res) => {
    DtiPrice.search(req.params.term, (err, results) => {
        if (err) {
            return res.status(500).json({ success: false, message: 'Server error' });
        }
        res.json({ success: true, prices: results });
    });
});

// Get DTI prices by category (public)
router.get('/category/:category', (req, res) => {
    DtiPrice.getByCategory(req.params.category, (err, results) => {
        if (err) {
            return res.status(500).json({ success: false, message: 'Server error' });
        }
        res.json({ success: true, prices: results });
    });
});

// Admin: Create DTI price
router.post('/', authMiddleware, roleCheck('admin'), (req, res) => {
    const { fish_name, category, min_price, max_price, suggested_price, unit, region, effective_date } = req.body;
    
    if (!fish_name || !category || !min_price || !max_price || !suggested_price || !effective_date) {
        return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    DtiPrice.create(req.body, (err, result) => {
        if (err) {
            return res.status(500).json({ success: false, message: 'Error creating DTI price' });
        }
        res.status(201).json({ success: true, message: 'DTI price created', id: result.insertId });
    });
});

// Admin: Update DTI price
router.put('/:id', authMiddleware, roleCheck('admin'), (req, res) => {
    DtiPrice.update(req.params.id, req.body, (err, result) => {
        if (err) {
            return res.status(500).json({ success: false, message: 'Error updating DTI price' });
        }
        res.json({ success: true, message: 'DTI price updated' });
    });
});

// Admin: Delete DTI price
router.delete('/:id', authMiddleware, roleCheck('admin'), (req, res) => {
    DtiPrice.delete(req.params.id, (err, result) => {
        if (err) {
            return res.status(500).json({ success: false, message: 'Error deleting DTI price' });
        }
        res.json({ success: true, message: 'DTI price deleted' });
    });
});

module.exports = router;
