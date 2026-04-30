# Aquatrack - Pages & Features Quick Reference

## 🔐 Public Pages (No Login Required)

### 1. index.html - Landing Page
- Features section
- Search bar
- Featured products (first 6)
- Call-to-action buttons
- Navigation to products and registration

### 2. register.html - User Registration
- Full name, email, password fields
- Role selection (Fishermen or Customer)
- Form validation
- Redirects to login after success

### 3. login.html - User Login
- Email and password fields
- JWT token generation
- Stores user data in localStorage
- Redirects to dashboard after login

### 4. products.html - Product Listing
- Shows all active products
- Search functionality
- Grid layout
- Click product card to view details

### 5. product-details.html - Product Details
- Full product information
- Quantity selector
- "Add to Cart" button (for customers)
- "Buy Now" button (for customers)
- "Edit" button (for product owner)
- Seller information

---

## 👤 Customer Pages (Role: customer)

### 6. cart.html - Shopping Cart
- View all cart items
- Update item quantities
- Remove items from cart
- Shows total price
- "Proceed to Checkout" button
- Cart persists in localStorage

### 7. checkout.html - Checkout Process
- Order summary with items and total
- Delivery address form
- Contact number field
- Payment method selection (COD, Bank Transfer, GCash, PayMaya)
- Order notes field
- "Place Order" button
- Clears cart after successful order

### 8. orders.html - Order History
- Table of all customer orders
- Order number, date, items count
- Total amount
- Order status (pending, processing, shipped, delivered, cancelled)
- Payment status (pending, paid, failed)
- "View Details" button for each order

### 9. order-details.html - Individual Order
- Complete order information
- Order number and date
- Order status and payment status
- Delivery address and contact
- List of ordered items with prices
- Total amount calculation

---

## 🎣 Fishermen Pages (Role: fishermen)

### 10. add-product.html - Add New Product
- Product name (required)
- Category dropdown (Tuna, Salmon, Tilapia, Bangus, etc.)
- Description textarea
- Price per unit (required)
- Quantity (required)
- Unit selector (kg, lbs, pcs)
- Catch date picker
- Location field
- "Add Product" button
- Redirects to my-products.html after success

### 11. edit-product.html - Edit Product
- Pre-filled form with existing product data
- Same fields as add-product
- "Update Product" button
- "Delete Product" button (with confirmation)
- "Cancel" button
- Only owner can edit their products

### 12. my-products.html - Product Management
- Table of all seller's products
- Shows: name, category, price, quantity, status, created date
- Actions: View, Edit, Activate/Deactivate
- "Add New Product" button at top
- Toggle status without deleting

---

## 🔧 Admin Pages (Role: admin)

### 13. admin-users.html - User Management
- Table of all registered users
- Shows: ID, name, email, role, status, registration date
- Role badges (color-coded)
- Actions per user:
  - Activate/Deactivate button
  - Delete button (with confirmation)
- Cannot modify self (current admin user)

### 14. admin-products.html - Product Management
- Table of all products from all sellers
- Shows: ID, name, category, seller, price, quantity, status
- Actions per product:
  - View button
  - Activate/Deactivate button
  - Delete button (with confirmation)
- Full control over all products

### 15. admin-orders.html - Order Management
- Table of all orders from all customers
- Shows: order #, customer name, date, total, status, payment status
- Dropdown to change order status:
  - Pending → Processing → Shipped → Delivered
  - Can also mark as Cancelled
- Dropdown to change payment status:
  - Pending → Paid / Failed
- Changes save immediately
- "View Details" button

---

## 📊 Dashboard Page (Role-based)

### 16. dashboard.html - Main Dashboard
Different view for each role:

**Admin Dashboard:**
- Statistics cards: Total Users, Total Products, Total Orders, Total Revenue
- Quick action buttons:
  - Manage Users
  - Manage Products
  - Manage Orders

**Fishermen Dashboard:**
- Statistics: My Products count, Products Sold count
- My Products section with "Add New Product" button
- Quick access to product management

**Customer Dashboard:**
- Statistics: My Orders count, Pending Orders count
- Recent Orders section
- "View All Orders" button

---

## 🧭 Navigation Menu (Dynamic)

### Public Menu (Not Logged In):
- Home
- Products
- Login
- Register

### Customer Menu (Logged In):
- Home
- Products
- Dashboard
- My Orders
- 🛒 Cart (with item count badge)
- Logout

### Fishermen Menu (Logged In):
- Home
- Products
- Dashboard
- My Products
- Logout

### Admin Menu (Logged In):
- Home
- Products
- Dashboard
- Admin (links to admin-users.html)
- Logout

---

## 🔄 Page Flow Examples

### Customer Shopping Flow:
1. Register as customer → register.html
2. Login → login.html
3. Browse products → products.html
4. Click product → product-details.html
5. Add to cart → cart icon updates
6. View cart → cart.html
7. Checkout → checkout.html
8. View orders → orders.html
9. View order details → order-details.html

### Fishermen Selling Flow:
1. Register as fishermen → register.html
2. Login → login.html
3. Dashboard → dashboard.html
4. Add product → add-product.html
5. Manage products → my-products.html
6. Edit product → edit-product.html

### Admin Management Flow:
1. Login as admin → login.html
2. Dashboard → dashboard.html (see statistics)
3. Manage users → admin-users.html
4. Manage products → admin-products.html
5. Manage orders → admin-orders.html

---

## 🔑 Test Accounts

Create these accounts or use registration:

### Admin (default):
- Email: admin@aquatrack.com
- Password: admin123
- Role: admin

### Fishermen (register new):
- Use register.html
- Select "Fishermen" role
- Can add products

### Customer (register new):
- Use register.html
- Select "Customer" role
- Can place orders

---

## 📱 Responsive Features

All pages are responsive and work on:
- Desktop (1200px+)
- Tablet (768px - 1199px)
- Mobile (< 768px)

Grid layouts automatically adjust:
- 3-column grid → 1-column on mobile
- Tables scroll horizontally on small screens
- Navigation collapses on mobile

---

## 🎨 Color Coding

### Status Badges:
- **Active** (Green) - Product/User is active
- **Inactive** (Gray) - Product/User is inactive
- **Pending** (Yellow) - Order/Payment pending
- **Processing** (Blue) - Order being prepared
- **Shipped** (Purple) - Order shipped
- **Delivered** (Green) - Order completed
- **Cancelled** (Red) - Order cancelled
- **Paid** (Green) - Payment received
- **Failed** (Red) - Payment failed

### Role Badges:
- **Admin** (Red) - System administrator
- **Fishermen** (Blue) - Product seller
- **Customer** (Purple) - Buyer

---

## 💾 Data Persistence

### localStorage (Browser):
- JWT Token: `token`
- User Data: `user` (id, full_name, email, role)
- Shopping Cart: `cart` (array of products)

### Database (MySQL):
- Users table
- Products table
- Orders table
- Order_items table
- Transactions table
- Reviews table (for future use)

---

## 🔧 All Working Buttons & Actions

✅ Register Account
✅ Login
✅ Logout
✅ Browse Products
✅ Search Products
✅ View Product Details
✅ Add to Cart
✅ Buy Now
✅ Update Cart Quantity
✅ Remove from Cart
✅ Proceed to Checkout
✅ Place Order
✅ View Orders
✅ View Order Details
✅ Add Product (Fishermen)
✅ Edit Product (Fishermen)
✅ Delete Product (Fishermen)
✅ Activate/Deactivate Product
✅ View My Products
✅ Manage Users (Admin)
✅ Manage Products (Admin)
✅ Manage Orders (Admin)
✅ Update Order Status (Admin)
✅ Update Payment Status (Admin)
✅ Delete User (Admin)
✅ Navigation Links

---

## 🚀 Quick Start Commands

### Start Backend:
```bash
cd backend
npm.cmd start
```
Backend runs on: http://localhost:5000

### Start Frontend:
```bash
cd frontend
npx http-server -p 8000
```
Frontend runs on: http://127.0.0.1:8000

### Database:
Make sure Laragon is running with MySQL active.

---

## 📞 All API Endpoints Used

### Auth:
- POST /api/auth/register
- POST /api/auth/login

### Products:
- GET /api/products
- GET /api/products/:id
- GET /api/products/seller/my-products
- POST /api/products
- PUT /api/products/:id
- DELETE /api/products/:id

### Orders:
- GET /api/orders/my-orders
- GET /api/orders/:id
- POST /api/orders
- PUT /api/orders/:id

### Admin:
- GET /api/admin/stats
- GET /api/admin/users
- GET /api/admin/products
- GET /api/admin/orders
- PUT /api/admin/users/:id
- PUT /api/admin/products/:id
- PUT /api/admin/orders/:id
- DELETE /api/admin/users/:id
- DELETE /api/admin/products/:id

---

**🎉 Everything is 100% Functional! All 16 pages working perfectly!**
