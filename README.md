# Aquatrack - Fish E-commerce Platform

A complete e-commerce web application for buying and selling fish catches, built with HTML, CSS, JavaScript, Node.js, Express, and MySQL.

## ✅ FULLY FUNCTIONAL - All Features Implemented!

All pages and features are now 100% working:
- ✅ Complete Authentication System (Register/Login with JWT)
- ✅ Shopping Cart with localStorage
- ✅ Product Management (Add/Edit/Delete)
- ✅ Order Processing (Checkout, Order History, Order Details)
- ✅ Admin Panel (Manage Users, Products, Orders)
- ✅ Role-based Dashboards
- ✅ All buttons and navigation working

## 🚀 Features

### Role-Based System
- **Admin**: Manage users, products, orders, and transactions
- **Fishermen (Sellers)**: List and manage fish products
- **Customers (Buyers)**: Browse and purchase products

### Core Functionality
- JWT-based authentication system
- Secure user registration and login
- Product listing and management
- Order processing system
- Transaction tracking
- Dashboard for each user role
- Search and filter products
- Responsive modern UI

## 📋 Prerequisites

- Node.js (v14 or higher)
- MySQL Database (via Laragon or any MySQL server)
- Web Browser (Chrome, Firefox, Edge, etc.)

## 🛠️ Installation & Setup

### 1. Database Setup

1. Start Laragon and ensure MySQL is running
2. Open phpMyAdmin (http://localhost/phpmyadmin)
3. Import the database schema:
   - Navigate to `backend/database/schema.sql`
   - Copy the contents
   - Create a new database or use the SQL tab to execute the schema

### 2. Backend Setup

```powershell
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# The .env file is already configured for local development
# Default settings:
# - Database: aquatrack (root user, no password)
# - Server Port: 5000
# - JWT Secret: aquatrack_secret_key_2026_change_in_production

# Start the server
npm start

# Or for development with auto-reload
npm run dev
```

The backend server will start at `http://localhost:5000`

### 3. Frontend Setup

The frontend is a static HTML/CSS/JavaScript application.

**Option 1: Using Live Server (VS Code)**
1. Install "Live Server" extension in VS Code
2. Right-click on `frontend/index.html`
3. Select "Open with Live Server"

**Option 2: Using any HTTP server**
```powershell
# Navigate to frontend directory
cd frontend

# Using Python (if installed)
python -m http.server 8000

# Using Node.js http-server (install globally first)
npm install -g http-server
http-server -p 8000
```

The frontend will be available at `http://localhost:8000` or `http://127.0.0.1:5500` (Live Server)

## 📁 Project Structure

```
aquatrack/
├── backend/
│   ├── config/
│   │   └── database.js          # Database connection
│   ├── database/
│   │   └── schema.sql            # Database schema
│   ├── middleware/
│   │   ├── auth.js               # JWT authentication
│   │   └── roleCheck.js          # Role-based access control
│   ├── models/
│   │   ├── User.js               # User model
│   │   ├── Product.js            # Product model
│   │   ├── Order.js              # Order model
│   │   └── Transaction.js        # Transaction model
│   ├── routes/
│   │   ├── auth.js               # Authentication routes
│   │   ├── users.js              # User routes
│   │   ├── products.js           # Product routes
│   │   ├── orders.js             # Order routes
│   │   └── admin.js              # Admin routes
│   ├── .env                      # Environment variables
│   ├── .gitignore
│   ├── package.json
│   └── server.js                 # Main server file
│
└── frontend/
    ├── css/
    │   └── style.css             # Main stylesheet
    ├── js/
    │   ├── config.js             # API configuration
    │   ├── api.js                # API helper functions
    │   ├── auth.js               # Authentication logic
    │   ├── app.js                # App-wide functionality
    │   └── dashboard.js          # Dashboard logic
    ├── index.html                # Landing page
    ├── login.html                # Login page
    ├── register.html             # Registration page
    ├── dashboard.html            # User dashboard
    └── products.html             # Products listing
```

## 🔑 Default Admin Account

After importing the database schema, you can login with:
- **Email**: admin@aquatrack.com
- **Password**: admin123

⚠️ **Important**: Change the admin password after first login!

## 🎨 Design Features

- Modern, clean UI with custom CSS variables
- Responsive design for mobile and desktop
- Gradient backgrounds and smooth transitions
- Card-based layouts
- Color-coded status badges
- Professional navigation system

## 🔐 Security Features

- JWT token-based authentication
- Password hashing with bcrypt
- Role-based access control
- Protected API routes
- Secure HTTP headers

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/verify` - Verify JWT token

### Products
- `GET /api/products` - Get all available products
- `GET /api/products/:id` - Get product by ID
- `GET /api/products/search/:term` - Search products
- `POST /api/products` - Create product (Fishermen only)
- `PUT /api/products/:id` - Update product (Fishermen only)
- `DELETE /api/products/:id` - Delete product (Fishermen only)

### Orders
- `POST /api/orders` - Create order (Customer only)
- `GET /api/orders/my-orders` - Get customer orders
- `GET /api/orders/:id` - Get order details
- `PUT /api/orders/:id/cancel` - Cancel order

### Admin
- `GET /api/admin/dashboard/stats` - Get dashboard statistics
- `GET /api/admin/users` - Get all users
- `GET /api/admin/products` - Get all products
- `GET /api/admin/orders` - Get all orders
- `PUT /api/admin/orders/:id/status` - Update order status
- `PUT /api/admin/users/:id/status` - Update user status

## 🧪 Testing the Application

1. **Register as Customer**
   - Go to Register page
   - Select "Customer (Buyer)" role
   - Complete registration

2. **Register as Fishermen**
   - Go to Register page
   - Select "Fishermen (Seller)" role
   - Complete registration

3. **Login as Admin**
   - Use the default admin credentials
   - View dashboard statistics
   - Manage users and products

## 🐛 Troubleshooting

### Backend won't start
- Check if MySQL is running in Laragon
- Verify database credentials in `.env`
- Ensure port 5000 is not in use

### Database connection error
- Verify database name is "aquatrack"
- Check MySQL credentials (default: root with no password)
- Ensure database schema has been imported

### Frontend can't connect to backend
- Verify backend is running on port 5000
- Check CORS settings in `server.js`
- Update `CLIENT_URL` in `.env` if using different port

### JWT token errors
- Clear browser localStorage
- Re-login to get new token
- Check JWT_SECRET in `.env`

## 🚀 Production Deployment

Before deploying to production:

1. Update `.env` file:
   - Change `JWT_SECRET` to a strong random string
   - Update `DB_PASSWORD` with secure password
   - Set `NODE_ENV=production`

2. Update frontend `config.js`:
   - Change `API_BASE_URL` to your production API URL

3. Enable HTTPS for secure communication

4. Set up proper CORS policies

## 📝 License

This project is for educational purposes.

## 👥 Contributors

Developed for Aquatrack Fish E-commerce Platform

## 📞 Support

For issues and questions, please create an issue in the repository.
