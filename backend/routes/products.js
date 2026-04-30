const express = require('express');
const router = express.Router();
const path = require('path');
const multer = require('multer');
const authMiddleware = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const Product = require('../models/Product');
const Audit = require('../models/Audit');

// Configure multer for product image uploads
const productStorage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, path.join(__dirname, '..', 'uploads', 'products'));
    },
    filename: function (req, file, cb) {
        const ext = path.extname(file.originalname).toLowerCase();
        cb(null, 'product-' + req.user.id + '-' + Date.now() + ext);
    }
});
const uploadProductImage = multer({
    storage: productStorage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: function (req, file, cb) {
        const allowed = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];
        const ext = path.extname(file.originalname).toLowerCase();
        if (allowed.includes(ext)) cb(null, true);
        else cb(new Error('Only image files (jpg, png, webp, gif) are allowed'));
    }
});

// Get all products (public)
router.get('/', (req, res) => {
    Product.getAvailable((err, results) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Server error'
            });
        }

        res.json({
            success: true,
            products: results
        });
    });
});

// Search products (public) — must be before /:id
router.get('/search/:term', (req, res) => {
    Product.search(req.params.term, (err, results) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Server error'
            });
        }

        res.json({
            success: true,
            products: results
        });
    });
});

// Get products by category (public) — must be before /:id
router.get('/category/:category', (req, res) => {
    Product.getByCategory(req.params.category, (err, results) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Server error'
            });
        }

        res.json({
            success: true,
            products: results
        });
    });
});

// Get seller's products (fishermen only) — must be before /:id
router.get('/seller/my-products', authMiddleware, roleCheck('fishermen'), (req, res) => {
    Product.getBySeller(req.user.id, (err, results) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Server error'
            });
        }

        res.json({
            success: true,
            products: results
        });
    });
});

// Get product by ID (public) — must be AFTER all specific routes
router.get('/:id', (req, res) => {
    Product.findById(req.params.id, (err, results) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Server error'
            });
        }

        if (results.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        res.json({
            success: true,
            product: results[0]
        });
    });
});

// Upload product image (fishermen only)
router.post('/upload-image', authMiddleware, roleCheck('fishermen'), (req, res) => {
    uploadProductImage.single('image')(req, res, function (err) {
        if (err) {
            const msg = err.code === 'LIMIT_FILE_SIZE' ? 'Image must be less than 5MB' : err.message;
            return res.status(400).json({ success: false, message: msg });
        }
        if (!req.file) return res.status(400).json({ success: false, message: 'No image file provided' });
        const imagePath = '/uploads/products/' + req.file.filename;
        res.json({ success: true, image: imagePath });
    });
});

// Create product (fishermen only)
router.post('/', authMiddleware, roleCheck('fishermen'), (req, res) => {
    const productData = {
        seller_id: req.user.id,
        name: req.body.name,
        description: req.body.description,
        category: req.body.category,
        price: req.body.price,
        quantity: req.body.quantity,
        unit: req.body.unit || 'kg',
        catch_date: req.body.catch_date,
        location: req.body.location,
        image: req.body.image
    };

    Product.create(productData, (err, result) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Error creating product'
            });
        }

        // Record audit
        Audit.create(req.user.id, 'product_created', JSON.stringify({ product_id: result.insertId, name: productData.name }), req.ip, null, () => {});

        res.status(201).json({
            success: true,
            message: 'Product created successfully',
            product_id: result.insertId
        });
    });
});

// Toggle product status (fishermen only - own products)
router.put('/:id/status', authMiddleware, roleCheck('fishermen'), (req, res) => {
    const { status } = req.body;

    if (!['available', 'sold'].includes(status)) {
        return res.status(400).json({ success: false, message: 'Invalid status. Allowed: available, sold' });
    }

    Product.findById(req.params.id, (err, results) => {
        if (err) return res.status(500).json({ success: false, message: 'Server error' });
        if (results.length === 0) return res.status(404).json({ success: false, message: 'Product not found' });
        if (results[0].seller_id !== req.user.id) return res.status(403).json({ success: false, message: 'Not authorized' });

        Product.updateStatus(req.params.id, status, (err, result) => {
            if (err) return res.status(500).json({ success: false, message: 'Error updating product status' });
            Audit.create(req.user.id, 'product_status_changed', JSON.stringify({ product_id: req.params.id, status: status }), req.ip, null, () => {});
            res.json({ success: true, message: 'Product status updated to ' + status });
        });
    });
});

// Update product (fishermen only - own products)
router.put('/:id', authMiddleware, roleCheck('fishermen'), (req, res) => {
    // First check if product belongs to user
    Product.findById(req.params.id, (err, results) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Server error'
            });
        }

        if (results.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        if (results[0].seller_id !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to update this product'
            });
        }

        const productData = {
            name: req.body.name,
            description: req.body.description,
            category: req.body.category,
            price: req.body.price,
            quantity: req.body.quantity,
            unit: req.body.unit,
            catch_date: req.body.catch_date,
            location: req.body.location,
            image: req.body.image
        };

        Product.update(req.params.id, productData, (err, result) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: 'Error updating product'
                });
            }

            // Record audit
            Audit.create(req.user.id, 'product_updated', JSON.stringify({ product_id: req.params.id, changes: productData }), req.ip, null, () => {});

            res.json({
                success: true,
                message: 'Product updated successfully'
            });
        });
    });
});

// Delete product (fishermen only - own products)
router.delete('/:id', authMiddleware, roleCheck('fishermen'), (req, res) => {
    // First check if product belongs to user
    Product.findById(req.params.id, (err, results) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Server error'
            });
        }

        if (results.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        if (results[0].seller_id !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to delete this product'
            });
        }

        Product.delete(req.params.id, (err, result) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: 'Error deleting product'
                });
            }

            // Record audit
            Audit.create(req.user.id, 'product_deleted', JSON.stringify({ product_id: req.params.id, name: results[0].name }), req.ip, null, () => {});

            res.json({
                success: true,
                message: 'Product deleted successfully'
            });
        });
    });
});

module.exports = router;
