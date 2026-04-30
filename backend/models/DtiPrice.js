const db = require('../config/database');

class DtiPrice {
    // Get all DTI prices
    static getAll(callback) {
        const sql = 'SELECT * FROM dti_fish_prices ORDER BY category, fish_name';
        db.query(sql, callback);
    }

    // Get DTI prices by category
    static getByCategory(category, callback) {
        const sql = 'SELECT * FROM dti_fish_prices WHERE category = ? ORDER BY fish_name';
        db.query(sql, [category], callback);
    }

    // Search DTI prices by fish name
    static search(term, callback) {
        const sql = 'SELECT * FROM dti_fish_prices WHERE fish_name LIKE ? OR category LIKE ? ORDER BY fish_name';
        const searchTerm = `%${term}%`;
        db.query(sql, [searchTerm, searchTerm], callback);
    }

    // Get DTI price by ID
    static findById(id, callback) {
        const sql = 'SELECT * FROM dti_fish_prices WHERE id = ?';
        db.query(sql, [id], callback);
    }

    // Create DTI price entry (admin only)
    static create(data, callback) {
        const sql = `INSERT INTO dti_fish_prices (fish_name, category, min_price, max_price, suggested_price, unit, region, effective_date)
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
        db.query(sql, [
            data.fish_name,
            data.category,
            data.min_price,
            data.max_price,
            data.suggested_price,
            data.unit || 'kg',
            data.region || 'National Capital Region',
            data.effective_date
        ], callback);
    }

    // Update DTI price entry (admin only)
    static update(id, data, callback) {
        const sql = `UPDATE dti_fish_prices SET 
                     fish_name = ?, category = ?, min_price = ?, max_price = ?, 
                     suggested_price = ?, unit = ?, region = ?, effective_date = ?
                     WHERE id = ?`;
        db.query(sql, [
            data.fish_name,
            data.category,
            data.min_price,
            data.max_price,
            data.suggested_price,
            data.unit || 'kg',
            data.region || 'National Capital Region',
            data.effective_date,
            id
        ], callback);
    }

    // Delete DTI price entry (admin only)
    static delete(id, callback) {
        const sql = 'DELETE FROM dti_fish_prices WHERE id = ?';
        db.query(sql, [id], callback);
    }

    // Get all categories
    static getCategories(callback) {
        const sql = 'SELECT DISTINCT category FROM dti_fish_prices ORDER BY category';
        db.query(sql, callback);
    }
}

module.exports = DtiPrice;
