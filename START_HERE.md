# 🚀 START HERE - Quick Setup Guide

## What is Aquatrack?
Aquatrack is a complete fish e-commerce platform where:
- **Fishermen** can sell their fresh catches
- **Customers** can buy fish online
- **Admins** manage the entire platform

## ⚡ Quick Start (3 Steps)

### Step 1: Database Setup (2 minutes)
1. Open Laragon and start it
2. Click "Database" → Open phpMyAdmin
3. Create new database: `aquatrack`
4. Go to SQL tab
5. Open file: `backend/database/schema.sql`
6. Copy all the SQL code
7. Paste in SQL tab and click "Go"
8. ✅ Database ready!

### Step 2: Start Backend (1 minute)
1. Open Command Prompt (cmd)
2. Type: `cd C:\Users\carlo\Desktop\hahahaa\backend`
3. Type: `npm.cmd start`
4. You should see: "Server running on port 5000"
5. ✅ Backend ready!

### Step 3: Start Frontend (1 minute)
1. Open ANOTHER Command Prompt window
2. Type: `cd C:\Users\carlo\Desktop\hahahaa\frontend`
3. Type: `npx http-server -p 8000`
4. You should see: "Available on: http://127.0.0.1:8000"
5. ✅ Frontend ready!

## 🌐 Open the Website
Open your browser and go to:
**http://127.0.0.1:8000**

---

## 👤 First Time Setup

### Create Your First Account
1. Click "Register" in the top menu
2. Fill in:
   - Full Name: Your Name
   - Email: your@email.com
   - Password: (at least 6 characters)
   - Role: Select "Customer" (to buy) or "Fishermen" (to sell)
3. Click "Create Account"
4. You'll be redirected to login
5. Login with your email and password

### Test as Admin
Want to test admin features?
1. Go to phpMyAdmin
2. Open `aquatrack` database
3. Click `users` table
4. Click "Insert" tab
5. Insert:
   - full_name: Admin User
   - email: admin@aquatrack.com
   - password: $2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi (this is "password" hashed)
   - role: admin
   - status: active
6. Click "Go"
7. Now login with:
   - Email: admin@aquatrack.com
   - Password: password

---

## 🎯 What Can I Do?

### As a Customer:
1. Browse products → Click "Products"
2. View product details → Click any product
3. Add to cart → Click "Add to Cart"
4. View cart → Click 🛒 icon
5. Checkout → Click "Proceed to Checkout"
6. View orders → Click "My Orders"

### As a Fishermen (Seller):
1. Add products → Click "My Products" → "Add New Product"
2. Edit products → Go to "My Products" → Click "Edit"
3. Manage inventory → Activate/Deactivate products
4. View dashboard → See your sales stats

### As an Admin:
1. View stats → Go to Dashboard
2. Manage users → Click "Admin" → "Manage Users"
3. Manage products → Go to "Manage Products"
4. Manage orders → Go to "Manage Orders"

---

## 📁 Important Files

### Backend Files:
- `backend/server.js` - Main server file
- `backend/.env` - Configuration (ports, database)
- `backend/database/schema.sql` - Database structure

### Frontend Files:
- `frontend/index.html` - Homepage
- `frontend/products.html` - Product listing
- `frontend/dashboard.html` - User dashboard
- `frontend/js/config.js` - API settings

---

## 🔧 Troubleshooting

### Backend won't start?
**Problem:** "npm is not recognized"
**Solution:** Use `npm.cmd` instead of `npm`

**Problem:** Port 5000 already in use
**Solution:** 
- Option 1: Close other apps using port 5000
- Option 2: Edit `backend/.env` and change PORT=5000 to PORT=5001

### Frontend won't load?
**Problem:** Port 8000 already in use
**Solution:** Use different port: `npx http-server -p 8001`
Then open: http://127.0.0.1:8001

### Can't connect to database?
**Problem:** "ECONNREFUSED"
**Solution:** 
1. Make sure Laragon is running
2. Check if MySQL is started (green indicator)
3. Verify database name is "aquatrack"

### Pages show errors?
**Problem:** "Failed to fetch"
**Solution:**
1. Check backend is running (http://localhost:5000/api/products should work)
2. Check CORS settings in backend/server.js
3. Clear browser cache (Ctrl + Shift + Delete)

---

## 📊 Test Data

Want some test products to start?

### Sample Product (Add as Fishermen):
- Name: Fresh Tuna
- Category: Tuna
- Description: Caught this morning from Manila Bay
- Price: 250
- Quantity: 10
- Unit: kg
- Location: Manila Bay

### Sample Product 2:
- Name: Bangus
- Category: Bangus
- Description: Fresh milkfish
- Price: 150
- Quantity: 20
- Unit: kg
- Location: Laguna de Bay

---

## 💡 Pro Tips

1. **Use Chrome or Edge** for best experience
2. **Clear cache** if you see old data (Ctrl + Shift + R)
3. **Check console** for errors (F12 → Console tab)
4. **Inspect Network** to see API calls (F12 → Network tab)
5. **Use test email** format: test1@test.com, test2@test.com, etc.

---

## 📱 Mobile Testing

To test on your phone (same WiFi network):
1. Find your computer's IP address:
   - Open Command Prompt
   - Type: `ipconfig`
   - Look for "IPv4 Address" (e.g., 192.168.1.5)
2. On your phone, open browser
3. Go to: `http://YOUR-IP:8000`
   - Example: http://192.168.1.5:8000

---

## 🎓 Learning Resources

### Project Structure:
```
aquatrack/
├── frontend/         ← All HTML/CSS/JS files
│   ├── *.html       ← 16 web pages
│   ├── css/         ← Styling
│   └── js/          ← JavaScript code
│
└── backend/         ← Node.js server
    ├── routes/      ← API endpoints
    ├── models/      ← Database queries
    ├── middleware/  ← Auth & security
    └── config/      ← Settings
```

### Key Technologies:
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Node.js, Express.js
- **Database**: MySQL
- **Auth**: JWT (JSON Web Tokens)
- **Security**: bcrypt password hashing

---

## ✅ Verification Checklist

Before you start using:
- [ ] Laragon is running (green tray icon)
- [ ] Database "aquatrack" exists
- [ ] Backend terminal shows "Server running on port 5000"
- [ ] Frontend terminal shows "Available on: http://127.0.0.1:8000"
- [ ] Browser opens http://127.0.0.1:8000 successfully
- [ ] You can see the homepage with blue navigation

---

## 🎉 You're Ready!

Everything is set up and 100% functional!

**Next Steps:**
1. Register an account
2. Explore the platform
3. Try adding products (as fishermen)
4. Try buying products (as customer)
5. Test admin features

**Need Help?**
- Check `README.md` for detailed documentation
- Check `PAGES_GUIDE.md` for page descriptions
- Check `TESTING_CHECKLIST.md` for testing scenarios

---

## 🌟 All Features Working:

✅ User Registration & Login
✅ Product Browsing & Search
✅ Shopping Cart (with persistence)
✅ Checkout & Order Placement
✅ Order History & Details
✅ Product Management (Add/Edit/Delete)
✅ Admin Panel (Users/Products/Orders)
✅ Role-Based Access Control
✅ Responsive Design (Mobile-friendly)
✅ Real-time Cart Updates
✅ Status Management
✅ Dashboard Statistics

**Happy fishing! 🐟**
