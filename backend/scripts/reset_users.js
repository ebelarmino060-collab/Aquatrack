const bcrypt = require('bcryptjs');
const db = require('../config/database');

async function resetUsers() {
    const salt = await bcrypt.genSalt(10);
    
    // Password: admin123
    const adminHash = await bcrypt.hash('admin123', salt);
    
    // Password: seller123
    const sellerHash = await bcrypt.hash('seller123', salt);
    
    // Password: customer123
    const customerHash = await bcrypt.hash('customer123', salt);
    
    // Update admin password
    db.query('UPDATE users SET password = ? WHERE username = ?', [adminHash, 'admin'], (err) => {
        if (err) console.error('Admin update error:', err);
        else console.log('✅ Admin password reset to: admin123');
    });
    
    // Update seller1 password
    db.query('UPDATE users SET password = ? WHERE username = ?', [sellerHash, 'seller1'], (err) => {
        if (err) console.error('Seller update error:', err);
        else console.log('✅ Seller (seller1) password reset to: seller123');
    });
    
    // Check if customer exists
    db.query('SELECT id FROM users WHERE role = ? LIMIT 1', ['customer'], (err, rows) => {
        if (err) {
            console.error('Customer check error:', err);
            process.exit(1);
        }
        
        if (rows.length > 0) {
            // Update existing customer
            db.query('UPDATE users SET password = ? WHERE role = ?', [customerHash, 'customer'], (err) => {
                if (err) console.error('Customer update error:', err);
                else console.log('✅ Customer password reset to: customer123');
                
                setTimeout(() => {
                    console.log('\n📋 Login Credentials:');
                    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
                    console.log('Admin:    admin@aquatrack.com / admin123');
                    console.log('Seller:   seller1@aquatrack.test / seller123');
                    console.log('Customer: Check table for email / customer123');
                    process.exit(0);
                }, 500);
            });
        } else {
            // Create new customer
            const customerData = {
                username: 'customer1',
                email: 'customer1@aquatrack.test',
                password: customerHash,
                role: 'customer',
                full_name: 'Sample Customer',
                status: 'active'
            };
            
            db.query('INSERT INTO users (username, email, password, role, full_name, status) VALUES (?, ?, ?, ?, ?, ?)',
                [customerData.username, customerData.email, customerData.password, customerData.role, customerData.full_name, customerData.status],
                (err, result) => {
                    if (err) console.error('Customer create error:', err);
                    else console.log('✅ Customer created: customer1@aquatrack.test / customer123');
                    
                    setTimeout(() => {
                        console.log('\n📋 Login Credentials:');
                        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
                        console.log('Admin:    admin@aquatrack.com / admin123');
                        console.log('Seller:   seller1@aquatrack.test / seller123');
                        console.log('Customer: customer1@aquatrack.test / customer123');
                        process.exit(0);
                    }, 500);
                }
            );
        }
    });
}

resetUsers().catch(err => {
    console.error('Reset failed:', err);
    process.exit(1);
});
