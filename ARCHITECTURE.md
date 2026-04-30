# 🏗️ Aquatrack Application Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         AQUATRACK SYSTEM                         │
│                    Fish E-commerce Platform                      │
└─────────────────────────────────────────────────────────────────┘

┌──────────────────┐         ┌──────────────────┐         ┌──────────────────┐
│                  │         │                  │         │                  │
│   FRONTEND       │◄───────►│    BACKEND       │◄───────►│    DATABASE      │
│   (HTML/CSS/JS)  │  HTTP   │   (Node.js)      │  MySQL  │   (MySQL)        │
│                  │  REST   │   (Express)      │         │                  │
│  Port: 5500      │   API   │   Port: 5000     │         │   Port: 3306     │
│                  │         │                  │         │                  │
└──────────────────┘         └──────────────────┘         └──────────────────┘
```

## Frontend Structure

```
frontend/
│
├── 📄 HTML Pages
│   ├── index.html          → Landing page with featured products
│   ├── login.html          → User login
│   ├── register.html       → User registration
│   ├── dashboard.html      → Role-based dashboard
│   └── products.html       → Product listing
│
├── 🎨 CSS Styling
│   └── css/
│       └── style.css       → Modern UI with CSS variables
│                             - Ocean theme colors
│                             - Responsive grid system
│                             - Card components
│                             - Form styling
│                             - Animations
│
└── ⚡ JavaScript
    └── js/
        ├── config.js       → API configuration
        ├── api.js          → HTTP request helpers
        ├── auth.js         → Login/Register logic
        ├── app.js          → App-wide functionality
        └── dashboard.js    → Dashboard logic
```

## Backend Structure

```
backend/
│
├── 📁 Configuration
│   └── config/
│       └── database.js     → MySQL connection pool
│
├── 🗄️ Database
│   └── database/
│       └── schema.sql      → Complete DB schema
│                             - Users table
│                             - Products table
│                             - Orders table
│                             - Order items table
│                             - Transactions table
│                             - Reviews table
│
├── 🛡️ Middleware
│   └── middleware/
│       ├── auth.js         → JWT token verification
│       └── roleCheck.js    → Role-based access control
│
├── 📦 Models
│   └── models/
│       ├── User.js         → User CRUD operations
│       ├── Product.js      → Product CRUD operations
│       ├── Order.js        → Order CRUD operations
│       └── Transaction.js  → Transaction operations
│
├── 🛣️ Routes
│   └── routes/
│       ├── auth.js         → /api/auth/* (login, register)
│       ├── users.js        → /api/users/* (profile)
│       ├── products.js     → /api/products/* (CRUD)
│       ├── orders.js       → /api/orders/* (create, view)
│       └── admin.js        → /api/admin/* (management)
│
└── ⚙️ Core Files
    ├── server.js           → Express app & server
    ├── package.json        → Dependencies
    └── .env                → Environment variables
```

## Database Schema

```
┌─────────────────┐
│     USERS       │
├─────────────────┤
│ id (PK)         │
│ username        │
│ email           │
│ password        │◄────┐
│ role            │     │
│ full_name       │     │
│ phone           │     │
│ address         │     │
│ status          │     │
└─────────────────┘     │
                        │
        ┌───────────────┴───────────────┐
        │                               │
┌───────▼────────┐            ┌────────▼────────┐
│   PRODUCTS     │            │     ORDERS      │
├────────────────┤            ├─────────────────┤
│ id (PK)        │            │ id (PK)         │
│ seller_id (FK) │            │ customer_id (FK)│
│ name           │            │ order_number    │
│ description    │◄───┐       │ total_amount    │
│ category       │    │       │ status          │
│ price          │    │       │ payment_status  │
│ quantity       │    │       │ shipping_address│
│ unit           │    │       └─────────────────┘
│ catch_date     │    │                │
│ location       │    │                │
│ status         │    │       ┌────────▼────────┐
└────────────────┘    │       │  ORDER_ITEMS    │
                      │       ├─────────────────┤
                      │       │ id (PK)         │
                      │       │ order_id (FK)   │
                      └───────┤ product_id (FK) │
                              │ quantity        │
                              │ price           │
                              │ subtotal        │
                              └─────────────────┘
```

## User Roles & Permissions

```
┌─────────────────────────────────────────────────────────────┐
│                        USER ROLES                            │
└─────────────────────────────────────────────────────────────┘

┌────────────────┐     ┌────────────────┐     ┌────────────────┐
│     ADMIN      │     │   FISHERMEN    │     │   CUSTOMER     │
│                │     │   (Seller)     │     │   (Buyer)      │
├────────────────┤     ├────────────────┤     ├────────────────┤
│ • Manage Users │     │ • Add Products │     │ • Browse       │
│ • View All     │     │ • Edit Own     │     │ • Search       │
│   Products     │     │   Products     │     │ • Place Orders │
│ • Manage       │     │ • Delete Own   │     │ • View Orders  │
│   Orders       │     │   Products     │     │ • Cancel       │
│ • View Stats   │     │ • View Sales   │     │   Pending      │
│ • Transactions │     │ • Dashboard    │     │ • Dashboard    │
│ • Full Access  │     │                │     │                │
└────────────────┘     └────────────────┘     └────────────────┘
```

## API Flow Example: User Login

```
1. User submits login form
   ↓
2. frontend/js/auth.js handles submit
   ↓
3. POST request to /api/auth/login
   ↓
4. backend/routes/auth.js receives request
   ↓
5. backend/models/User.js queries database
   ↓
6. Password verified with bcrypt
   ↓
7. JWT token generated
   ↓
8. Token + user data returned
   ↓
9. Stored in localStorage
   ↓
10. Redirect to dashboard
```

## Security Layers

```
┌──────────────────────────────────────────┐
│         Security Implementation           │
├──────────────────────────────────────────┤
│                                          │
│  1. Password Hashing (bcrypt)            │
│     └─> Salt rounds: 10                  │
│                                          │
│  2. JWT Authentication                   │
│     └─> Expiry: 7 days                   │
│                                          │
│  3. Role-Based Access Control            │
│     └─> Middleware checks                │
│                                          │
│  4. Input Validation                     │
│     └─> express-validator                │
│                                          │
│  5. CORS Protection                      │
│     └─> Configured origins               │
│                                          │
└──────────────────────────────────────────┘
```

## Technology Stack

```
┌─────────────────────────────────────────────┐
│              FRONTEND                        │
├─────────────────────────────────────────────┤
│ • HTML5                                     │
│ • CSS3 (Custom Properties/Variables)        │
│ • Vanilla JavaScript (ES6+)                 │
│ • Fetch API for HTTP requests               │
│ • LocalStorage for auth persistence         │
└─────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│              BACKEND                         │
├─────────────────────────────────────────────┤
│ • Node.js (v14+)                            │
│ • Express.js (Web framework)                │
│ • mysql2 (Database driver)                  │
│ • jsonwebtoken (JWT auth)                   │
│ • bcryptjs (Password hashing)               │
│ • express-validator (Input validation)      │
│ • dotenv (Environment config)               │
│ • cors (Cross-origin resource sharing)      │
└─────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│              DATABASE                        │
├─────────────────────────────────────────────┤
│ • MySQL 5.7+                                │
│ • phpMyAdmin (GUI management)               │
│ • Laragon (Development environment)         │
└─────────────────────────────────────────────┘
```

## Development Workflow

```
1. Database Design
   └─> Create schema with relationships

2. Backend Development
   └─> Models → Routes → Middleware

3. API Testing
   └─> Test endpoints with Postman/Thunder Client

4. Frontend Development
   └─> HTML structure → CSS styling → JS logic

5. Integration
   └─> Connect frontend to backend APIs

6. Testing
   └─> Test all user flows and roles

7. Deployment
   └─> Production configuration
```

---

## Quick Navigation

- Backend Entry: `backend/server.js`
- Frontend Entry: `frontend/index.html`
- Database Schema: `backend/database/schema.sql`
- API Config: `frontend/js/config.js`
- Main Styles: `frontend/css/style.css`
