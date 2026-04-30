const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config();

// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const productRoutes = require('./routes/products');
const orderRoutes = require('./routes/orders');
const adminRoutes = require('./routes/admin');
const subAdminRoutes = require('./routes/subAdmin');
const dtiPriceRoutes = require('./routes/dtiPrices');
const locationRoutes = require('./routes/locations');
const auditsRoutes = require('./routes/audits');
const paymentsRoutes = require('./routes/payments');
const productRequestRoutes = require('./routes/productRequests');

// Import database
const db = require('./config/database');

// Initialize express app
const app = express();

// Middleware
// Allow CORS for development: reflect request origin (enables local network IPs)
app.use(cors({
    origin: true,
    credentials: true
}));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Test database connection
db.getConnection((err, connection) => {
    if (err) {
        console.error('Error connecting to database:', err);
        return;
    }
    console.log('Database connected successfully');
    connection.release();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/sub-admin', subAdminRoutes);
app.use('/api/dti-prices', dtiPriceRoutes);
app.use('/api/locations', locationRoutes);
app.use('/api/audits', auditsRoutes);
app.use('/api/payments', paymentsRoutes);
app.use('/api/product-requests', productRequestRoutes);

// Health check route
app.get('/', (req, res) => {
    res.json({ 
        message: 'Aquatrack API Server',
        status: 'running',
        version: '1.0.0'
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(err.status || 500).json({
        success: false,
        message: err.message || 'Internal Server Error',
        error: process.env.NODE_ENV === 'development' ? err : {}
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found'
    });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV}`);
});

module.exports = app;
