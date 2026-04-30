# Aquatrack - Complete Testing Checklist ✅

## Pre-Testing Setup
- [ ] Laragon is running
- [ ] MySQL database "aquatrack" exists
- [ ] Database schema imported from backend/database/schema.sql
- [ ] Backend server running on http://localhost:5000
- [ ] Frontend server running on http://127.0.0.1:8000

---

## 1️⃣ Authentication Testing

### Register New User
- [ ] Go to http://127.0.0.1:8000/register.html
- [ ] Fill in all required fields
- [ ] Select "Customer" role
- [ ] Click "Create Account"
- [ ] Success message appears
- [ ] Redirects to login.html

### Register Fishermen
- [ ] Go to register page
- [ ] Create account with "Fishermen" role
- [ ] Success and redirect to login

### Login Testing
- [ ] Go to http://127.0.0.1:8000/login.html
- [ ] Enter registered credentials
- [ ] Click "Login"
- [ ] Success message appears
- [ ] Redirects to dashboard.html
- [ ] Navigation menu updates with role-specific links

### Logout Testing
- [ ] Click "Logout" in navigation
- [ ] Redirects to login page
- [ ] Cannot access protected pages without login

---

## 2️⃣ Customer Flow Testing

### Browse Products
- [ ] Login as customer
- [ ] Click "Products" in navigation
- [ ] Products display in grid
- [ ] Search bar is visible
- [ ] Can search for products

### View Product Details
- [ ] Click on any product card
- [ ] Redirects to product-details.html?id=X
- [ ] Product information displays
- [ ] Quantity selector works (+/- buttons)
- [ ] "Add to Cart" button visible
- [ ] "Buy Now" button visible

### Shopping Cart
- [ ] Click "Add to Cart" on product details page
- [ ] Success message appears
- [ ] Cart icon in navigation updates count
- [ ] Click cart icon (🛒 Cart)
- [ ] Redirects to cart.html
- [ ] Cart items display correctly
- [ ] Can update quantity (+ / - / direct input)
- [ ] Can remove items
- [ ] Total price updates automatically

### Checkout Process
- [ ] From cart, click "Proceed to Checkout"
- [ ] Redirects to checkout.html
- [ ] Order summary displays correctly
- [ ] Fill in delivery address
- [ ] Enter contact number
- [ ] Select payment method
- [ ] Add notes (optional)
- [ ] Click "Place Order"
- [ ] Success message appears
- [ ] Cart clears automatically
- [ ] Redirects to orders.html

### View Orders
- [ ] Click "My Orders" in navigation
- [ ] Orders display in table
- [ ] Order information correct (ID, date, total, status)
- [ ] Click "View Details" on an order
- [ ] Order details page displays
- [ ] All order information correct
- [ ] Items list displays with prices
- [ ] Total calculation correct

### Buy Now (Quick Purchase)
- [ ] Go to product details
- [ ] Set quantity
- [ ] Click "Buy Now"
- [ ] Redirects to checkout with only this item
- [ ] Previous cart cleared
- [ ] Can complete purchase

---

## 3️⃣ Fishermen Flow Testing

### Add New Product
- [ ] Login as fishermen
- [ ] Click "My Products" in navigation
- [ ] Click "Add New Product"
- [ ] Redirects to add-product.html
- [ ] Fill in product name (required)
- [ ] Select category
- [ ] Add description
- [ ] Enter price (required)
- [ ] Enter quantity (required)
- [ ] Select unit
- [ ] Select catch date (optional)
- [ ] Enter location (optional)
- [ ] Click "Add Product"
- [ ] Success message appears
- [ ] Redirects to my-products.html
- [ ] New product appears in list

### View My Products
- [ ] All added products display in table
- [ ] Shows: name, category, price, quantity, status, date
- [ ] "Add New Product" button at top works
- [ ] View, Edit, and Activate/Deactivate buttons visible

### Edit Product
- [ ] Click "Edit" on a product
- [ ] Redirects to edit-product.html?id=X
- [ ] Form pre-filled with current data
- [ ] Can modify any field
- [ ] Click "Update Product"
- [ ] Success message appears
- [ ] Redirects to my-products.html
- [ ] Changes reflected in list

### Delete Product
- [ ] On edit page, click "Delete Product"
- [ ] Confirmation dialog appears
- [ ] Confirm deletion
- [ ] Success message
- [ ] Redirects to my-products.html
- [ ] Product removed from list

### Toggle Product Status
- [ ] On my-products page, click "Activate" or "Deactivate"
- [ ] Status updates immediately
- [ ] Success message appears
- [ ] Button text changes
- [ ] Product status reflected in table

### Dashboard (Fishermen)
- [ ] Click "Dashboard"
- [ ] Statistics show: My Products count
- [ ] My Products section displays
- [ ] "Add New Product" button works

---

## 4️⃣ Admin Flow Testing

### Admin Login
- [ ] Logout if logged in
- [ ] Create admin user or use default
- [ ] Login with admin credentials
- [ ] Redirects to dashboard
- [ ] Admin-specific navigation items visible

### Admin Dashboard
- [ ] Statistics cards display:
  - [ ] Total Users
  - [ ] Total Products
  - [ ] Total Orders
  - [ ] Total Revenue
- [ ] Quick action buttons work:
  - [ ] Manage Users
  - [ ] Manage Products
  - [ ] Manage Orders

### Manage Users
- [ ] Click "Admin" in navigation or "Manage Users"
- [ ] All users display in table
- [ ] Shows: ID, name, email, role, status, date
- [ ] Role badges color-coded
- [ ] Cannot modify self (current admin)
- [ ] Click "Activate/Deactivate" on user
- [ ] Status updates immediately
- [ ] Click "Delete" on user
- [ ] Confirmation appears
- [ ] User deleted successfully

### Manage Products
- [ ] Navigate to admin-products.html
- [ ] All products from all sellers display
- [ ] Shows: ID, name, category, seller, price, quantity, status
- [ ] Click "View" - opens product details
- [ ] Click "Activate/Deactivate" - status changes
- [ ] Click "Delete" - product removed after confirmation

### Manage Orders
- [ ] Navigate to admin-orders.html
- [ ] All orders from all customers display
- [ ] Shows: order #, customer, date, total, status, payment
- [ ] Change order status via dropdown:
  - [ ] Select "Processing" - saves immediately
  - [ ] Select "Shipped" - updates successfully
  - [ ] Select "Delivered" - updates successfully
  - [ ] Select "Cancelled" - updates successfully
- [ ] Change payment status via dropdown:
  - [ ] Select "Paid" - updates immediately
  - [ ] Select "Failed" - updates successfully
- [ ] Click "View Details" - shows order details

---

## 5️⃣ Navigation Testing

### Public Navigation (Not Logged In)
- [ ] Home link works
- [ ] Products link works
- [ ] Login link works
- [ ] Register link works

### Customer Navigation
- [ ] Home link works
- [ ] Products link works
- [ ] Dashboard link works
- [ ] My Orders link works
- [ ] Cart icon shows count
- [ ] Cart icon links to cart.html
- [ ] Logout works

### Fishermen Navigation
- [ ] Home link works
- [ ] Products link works
- [ ] Dashboard link works
- [ ] My Products link works
- [ ] Logout works

### Admin Navigation
- [ ] Home link works
- [ ] Products link works
- [ ] Dashboard link works
- [ ] Admin link works (goes to admin-users.html)
- [ ] Logout works

---

## 6️⃣ Search & Filter Testing

### Product Search
- [ ] On products.html, enter search term
- [ ] Click "Search" or press Enter
- [ ] Results filter correctly
- [ ] Clear search returns all products

### Homepage Search
- [ ] On index.html, use search bar
- [ ] Redirects to products.html with search query
- [ ] Results display correctly

---

## 7️⃣ UI/UX Testing

### Responsive Design
- [ ] Resize browser window
- [ ] Grid layouts adapt (3-column → 1-column)
- [ ] Navigation remains usable
- [ ] Tables scroll horizontally on small screens
- [ ] Forms remain readable

### Buttons & Interactions
- [ ] All buttons have hover effects
- [ ] Primary buttons stand out (blue)
- [ ] Danger buttons are red
- [ ] Success messages are green
- [ ] Error messages are red
- [ ] Loading spinners show during data fetch

### Forms
- [ ] Required fields validated
- [ ] Email format validated
- [ ] Number inputs accept only numbers
- [ ] Date pickers work correctly
- [ ] Dropdown menus functional
- [ ] Form submission prevents default
- [ ] Success/error alerts display

### Data Display
- [ ] Currency formatted correctly (₱X.XX)
- [ ] Dates formatted properly
- [ ] Status badges color-coded
- [ ] Empty states display messages
- [ ] Loading states show spinners

---

## 8️⃣ Cart Functionality Testing

### Cart Persistence
- [ ] Add items to cart
- [ ] Close browser
- [ ] Reopen and login
- [ ] Cart items still present

### Cart Count Badge
- [ ] Badge shows correct item count
- [ ] Updates when adding to cart
- [ ] Updates when removing from cart
- [ ] Updates when changing quantity
- [ ] Clears to 0 after order

### Cart Operations
- [ ] Add same product twice - quantity increases
- [ ] Add different products - separate entries
- [ ] Update quantity to 0 - removes item
- [ ] Remove item - deletes from cart
- [ ] Clear cart - empties everything

---

## 9️⃣ Error Handling Testing

### Invalid Login
- [ ] Try wrong email
- [ ] Try wrong password
- [ ] Error message displays

### Invalid Registration
- [ ] Try duplicate email
- [ ] Try weak password
- [ ] Try invalid email format
- [ ] Appropriate errors display

### Protected Routes
- [ ] Try accessing dashboard.html without login
- [ ] Redirects to login.html
- [ ] Try accessing admin page as customer
- [ ] Redirects to dashboard
- [ ] Try editing other user's product
- [ ] Access denied

### Network Errors
- [ ] Stop backend server
- [ ] Try any action
- [ ] Error message displays
- [ ] Restart server - functionality resumes

---

## 🔟 Data Integrity Testing

### Order Creation
- [ ] Place order
- [ ] Check database orders table
- [ ] Order record created
- [ ] Check order_items table
- [ ] Items recorded correctly
- [ ] Total amount matches cart

### Product Management
- [ ] Add product
- [ ] Check products table
- [ ] Product exists with correct data
- [ ] Edit product
- [ ] Changes saved in database
- [ ] Delete product
- [ ] Record removed or status changed

### User Management
- [ ] Register user
- [ ] Check users table
- [ ] Password is hashed
- [ ] JWT token generated on login

---

## ✅ Final Checklist

- [ ] All 16 HTML pages exist
- [ ] All JavaScript files loaded correctly
- [ ] CSS styling applied to all pages
- [ ] No console errors in browser
- [ ] No 404 errors for resources
- [ ] Backend API responding correctly
- [ ] Database queries executing
- [ ] All CRUD operations working
- [ ] Authentication system functional
- [ ] Authorization by role working
- [ ] Shopping cart fully operational
- [ ] Checkout process complete
- [ ] Order management working
- [ ] Admin panel functional
- [ ] Responsive on mobile
- [ ] Cross-browser compatible

---

## 🐛 Known Issues / Notes

- Images are placeholders (🐟 emoji)
- Payment is simulated (no actual gateway)
- Email notifications not implemented
- Real-time updates not implemented
- File uploads not implemented

---

## 🎉 Success Criteria

✅ User can register and login
✅ Customer can browse, add to cart, and checkout
✅ Fishermen can add and manage products
✅ Admin can manage all users, products, and orders
✅ All pages load without errors
✅ All buttons and links functional
✅ Data persists correctly
✅ Role-based access working
✅ Cart system working with localStorage
✅ Order processing complete

**If all items above are checked, the application is 100% functional!** 🚀

---

## 📝 Testing Notes

Date: _________________
Tester: _________________
Browser: _________________
Issues Found: _________________
_________________________________
_________________________________

Overall Status: ⬜ Pass  ⬜ Fail
