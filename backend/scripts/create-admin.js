const bcrypt = require('bcryptjs');
const db = require('../config/database');

// Create a new admin account
async function createAdmin() {
    const username = 'admin2';
    const email = 'admin2@aquatrack.com';
    const password = 'admin123';
    const full_name = 'Second Administrator';

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    const sql = `INSERT INTO users (username, email, password, role, full_name, status, email_verified) 
                 VALUES (?, ?, ?, ?, ?, ?, ?)`;

    db.query(sql, [
        username,
        email,
        hashedPassword,
        'admin',
        full_name,
        'active',
        1
    ], (err, result) => {
        if (err) {
            console.error('Error creating admin:', err);
        } else {
            console.log('✅ New admin account created successfully!');
            console.log({
                username: username,
                email: email,
                password: password,
                role: 'admin'
            });
        }
        process.exit();
    });
}

createAdmin();
