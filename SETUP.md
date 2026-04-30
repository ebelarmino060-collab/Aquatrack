# ⚙️ System Requirements & Installation

## Prerequisites Installation

### 1. Install Node.js (Required for Backend)

**Download Node.js:**
1. Go to: https://nodejs.org/
2. Download "LTS" version (recommended)
3. Run installer and follow the wizard
4. Accept all defaults

**Verify Installation:**
```powershell
node --version
npm --version
```

### 2. Install Laragon (For MySQL Database)

**Download Laragon:**
1. Go to: https://laragon.org/download/
2. Download "Laragon Full"
3. Install to default location
4. Start Laragon

**Laragon Includes:**
- MySQL (Database)
- PHP
- Apache
- phpMyAdmin

---

## After Installing Prerequisites

### Run Backend Setup

```powershell
# Open PowerShell in VS Code
cd backend
npm install
npm start
```

### Run Frontend

**Method 1: VS Code Live Server**
1. Install "Live Server" extension
2. Right-click `frontend/index.html`
3. Select "Open with Live Server"

**Method 2: Python HTTP Server**
```powershell
cd frontend
python -m http.server 8000
```

---

## Verification Checklist

✅ Node.js installed (`node --version` works)
✅ npm installed (`npm --version` works)
✅ Laragon running (MySQL green light)
✅ Database created (via phpMyAdmin)
✅ Backend running (port 5000)
✅ Frontend accessible (browser opens)

---

## Download Links

- **Node.js**: https://nodejs.org/ (v18 LTS or higher)
- **Laragon**: https://laragon.org/download/
- **VS Code**: https://code.visualstudio.com/ (if needed)

---

## Installation Order

1. ✅ Install Node.js (5 minutes)
2. ✅ Install Laragon (5 minutes)
3. ✅ Start Laragon
4. ✅ Import database schema
5. ✅ Run `npm install` in backend folder
6. ✅ Start backend server
7. ✅ Open frontend in browser

Total Time: ~15 minutes

---

## Quick Test

After installation, run these commands:

```powershell
# Test Node.js
node --version

# Test npm
npm --version

# Test backend dependencies
cd backend
npm install

# Start backend
npm start
```

Expected output:
```
Server is running on port 5000
Database connected successfully
```

---

## Need Help?

If npm command not found:
1. Close and reopen PowerShell/Terminal
2. Restart VS Code
3. Restart computer (to refresh PATH)
4. Re-install Node.js

If Laragon MySQL won't start:
1. Stop all services
2. Check if port 3306 is free
3. Restart Laragon as Administrator

---

Happy Setup! 🚀
