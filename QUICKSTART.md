# Aquatrack Quick Start Guide

## Step-by-Step Setup (5 minutes)

### 1️⃣ Database Setup (2 minutes)

1. **Start Laragon**
   - Open Laragon
   - Click "Start All" button
   - Wait for MySQL and Apache to start

2. **Create Database**
   - Open browser and go to: `http://localhost/phpmyadmin`
   - Click "SQL" tab
   - Copy entire content from `backend/database/schema.sql`
   - Paste in SQL tab and click "Go"
   - Database "aquatrack" is now created with all tables!

### 2️⃣ Backend Setup (2 minutes)

Open PowerShell or Terminal in VS Code:

```powershell
# Navigate to backend folder
cd backend

# Install all dependencies (takes 1-2 minutes)
npm install

# Start the server
npm start
```

✅ You should see: "Server is running on port 5000" and "Database connected successfully"

### 3️⃣ Frontend Setup (1 minute)

**Option A: VS Code Live Server (Recommended)**
1. Install "Live Server" extension in VS Code
2. Open `frontend/index.html`
3. Right-click → "Open with Live Server"
4. Browser opens automatically at `http://127.0.0.1:5500`

**Option B: Simple HTTP Server**
```powershell
# Open new terminal
cd frontend
python -m http.server 8000
```
Then open: `http://localhost:8000`

---

## 🎉 You're Ready!

### Test the System:

1. **Visit Homepage**: `http://127.0.0.1:5500` (or your frontend URL)
2. **Login as Admin**:
   - Email: `admin@aquatrack.com`
   - Password: `admin123`
3. **Or Register New Account**:
   - Click "Register"
   - Choose role: Customer or Fishermen
   - Fill in details and submit

---

## 🎯 Quick Actions by Role

### As Admin (admin@aquatrack.com / admin123)
- View dashboard statistics
- Manage all users
- Manage all products
- View all orders and transactions

### As Fishermen (Seller)
1. Register as "Fishermen"
2. Go to Dashboard
3. Click "Add New Product"
4. List your fish catches

### As Customer (Buyer)
1. Register as "Customer"
2. Browse products
3. View product details
4. Place orders

---

## 🔧 Quick Fixes

**Backend not connecting?**
```powershell
# Check if running
netstat -ano | findstr :5000

# Restart backend
cd backend
npm start
```

**Frontend not loading?**
- Make sure Live Server is running
- Check browser console (F12) for errors
- Verify backend URL in `frontend/js/config.js`

**Database error?**
- Ensure Laragon MySQL is running (green icon)
- Re-import `backend/database/schema.sql`
- Check credentials in `backend/.env`

---

## 📱 What to Try First

1. ✅ Register as a customer
2. ✅ Register as a fishermen
3. ✅ Login as admin
4. ✅ As fishermen: Add a product
5. ✅ As customer: Browse and view products
6. ✅ As admin: View dashboard stats

---

## 🎨 Modern UI Features

- 🎨 Beautiful gradient backgrounds
- 📱 Fully responsive design
- 🌊 Ocean-themed color palette
- ⚡ Smooth animations and transitions
- 🎯 Intuitive navigation
- 💳 Clean card-based layouts

---

## 📞 Need Help?

Common URLs:
- Frontend: `http://127.0.0.1:5500` or `http://localhost:8000`
- Backend API: `http://localhost:5000`
- PHPMyAdmin: `http://localhost/phpmyadmin`
- API Health: `http://localhost:5000/` (should show "running")

Happy Coding! 🐟
