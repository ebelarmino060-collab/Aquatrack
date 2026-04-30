const db = require('../config/database');

class Product {
    // Create new product
    static create(productData, callback) {
        const sql = `INSERT INTO products (seller_id, name, description, category, price, quantity, unit, catch_date, location, image) 
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
        
        db.query(sql, [
            productData.seller_id,
            productData.name,
            productData.description,
            productData.category,
            productData.price,
            productData.quantity,
            productData.unit || 'kg',
            productData.catch_date,
            productData.location,
            productData.image || null
        ], callback);
    }

    // Get product by ID
    static findById(id, callback) {
        const sql = `SELECT p.*, u.username as seller_name, u.phone as seller_phone 
                     FROM products p 
                     LEFT JOIN users u ON p.seller_id = u.id 
                     WHERE p.id = ?`;
        db.query(sql, [id], callback);
    }

    // Get all products
    static getAll(callback) {
        const sql = `SELECT p.*, u.username as seller_name 
                     FROM products p 
                     LEFT JOIN users u ON p.seller_id = u.id 
                     ORDER BY p.created_at DESC`;
        db.query(sql, callback);
    }

    // Get available products
    static getAvailable(callback) {
        const sql = `SELECT p.*, u.username as seller_name 
                     FROM products p 
                     LEFT JOIN users u ON p.seller_id = u.id 
                     WHERE p.status = 'available' AND p.quantity > 0
                     ORDER BY p.created_at DESC`;
        db.query(sql, callback);
    }

    // Get products by seller
    static getBySeller(sellerId, callback) {
        const sql = `SELECT * FROM products WHERE seller_id = ? ORDER BY created_at DESC`;
        db.query(sql, [sellerId], callback);
    }

    // Get products by category
    static getByCategory(category, callback) {
        const sql = `SELECT p.*, u.username as seller_name 
                     FROM products p 
                     LEFT JOIN users u ON p.seller_id = u.id 
                     WHERE p.category = ? AND p.status = 'available'
                     ORDER BY p.created_at DESC`;
        db.query(sql, [category], callback);
    }

    // Search products
    static search(searchTerm, callback) {
        const sql = `SELECT p.*, u.username as seller_name 
                     FROM products p 
                     LEFT JOIN users u ON p.seller_id = u.id 
                     WHERE (p.name LIKE ? OR p.description LIKE ? OR p.category LIKE ?) 
                     AND p.status = 'available'
                     ORDER BY p.created_at DESC`;
        const term = `%${searchTerm}%`;
        db.query(sql, [term, term, term], callback);
    }

    // Update product
    static update(id, productData, callback) {
        const sql = `UPDATE products SET 
                     name = ?, 
                     description = ?, 
                     category = ?,
                     price = ?,
                     quantity = ?,
                     unit = ?,
                     catch_date = ?,
                     location = ?,
                     image = COALESCE(?, image),
                     updated_at = CURRENT_TIMESTAMP
                     WHERE id = ?`;
        
        db.query(sql, [
            productData.name,
            productData.description,
            productData.category,
            productData.price,
            productData.quantity,
            productData.unit,
            productData.catch_date,
            productData.location,
            productData.image || null,
            id
        ], callback);
    }

    // Update product status
    static updateStatus(id, status, callback) {
        const sql = 'UPDATE products SET status = ? WHERE id = ?';
        db.query(sql, [status, id], callback);
    }

    // Update product quantity
    static updateQuantity(id, quantity, callback) {
        const sql = 'UPDATE products SET quantity = ? WHERE id = ?';
        db.query(sql, [quantity, id], callback);
    }

    // Delete product
    static delete(id, callback) {
        const sql = 'DELETE FROM products WHERE id = ?';
        db.query(sql, [id], callback);
    }

    // Get product count
    static count(callback) {
        const sql = 'SELECT COUNT(*) as count FROM products';
        db.query(sql, callback);
    }
}

module.exports = Product;
