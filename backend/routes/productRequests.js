const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const ProductRequest = require('../models/ProductRequest');
const Product = require('../models/Product');
const Audit = require('../models/Audit');

// Create product request (any authenticated user)
router.post('/', authMiddleware, (req, res) => {
    const productId = parseInt(req.body.product_id, 10);
    const quantity = parseFloat(req.body.quantity);
    const note = req.body.note || '';

    if (!productId || !Number.isFinite(quantity) || quantity <= 0) {
        return res.status(400).json({ success: false, message: 'Invalid product or quantity' });
    }

    Product.findById(productId, (err, results) => {
        if (err) return res.status(500).json({ success: false, message: 'Server error' });
        if (!results || results.length === 0) return res.status(404).json({ success: false, message: 'Product not found' });

        const product = results[0];
        if (product.seller_id === req.user.id) {
            return res.status(400).json({ success: false, message: 'You cannot request your own product' });
        }
        if (product.status !== 'available' || product.quantity <= 0) {
            return res.status(400).json({ success: false, message: 'Product is not available' });
        }
        if (quantity > parseFloat(product.quantity)) {
            return res.status(400).json({ success: false, message: 'Requested quantity exceeds available stock' });
        }

        const requestData = {
            product_id: productId,
            buyer_id: req.user.id,
            seller_id: product.seller_id,
            requested_qty: quantity,
            note: note,
            status: 'pending'
        };

        ProductRequest.create(requestData, (err2, result) => {
            if (err2) return res.status(500).json({ success: false, message: 'Error creating request' });

            Audit.create(req.user.id, 'product_request_created', JSON.stringify({
                request_id: result.insertId,
                product_id: productId,
                quantity: quantity
            }), req.ip, null, () => {});

            res.status(201).json({
                success: true,
                message: 'Request sent to seller',
                request_id: result.insertId
            });
        });
    });
});

// Get seller product requests (fishermen only)
router.get('/seller', authMiddleware, roleCheck('fishermen'), (req, res) => {
    ProductRequest.getBySeller(req.user.id, (err, results) => {
        if (err) return res.status(500).json({ success: false, message: 'Server error' });
        res.json({ success: true, requests: results || [] });
    });
});

// Get buyer product requests (any authenticated user)
router.get('/buyer', authMiddleware, (req, res) => {
    ProductRequest.getByBuyer(req.user.id, (err, results) => {
        if (err) return res.status(500).json({ success: false, message: 'Server error' });
        res.json({ success: true, requests: results || [] });
    });
});

// Approve product request (fishermen only)
router.put('/:id/approve', authMiddleware, roleCheck('fishermen'), (req, res) => {
    ProductRequest.approve(req.params.id, req.user.id, (err, result) => {
        if (err) return res.status(500).json({ success: false, message: 'Server error' });
        if (!result || result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Request not found or already processed' });
        }

        Audit.create(req.user.id, 'product_request_approved', JSON.stringify({ request_id: req.params.id }), req.ip, null, () => {});

        res.json({ success: true, message: 'Request approved' });
    });
});

module.exports = router;
