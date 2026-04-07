# QUICK START GUIDE

## Installation & Running SCCMS

### Step 1: Navigate to Backend Directory
```bash
cd "Software Change & Configuration Management System\backend"
```

### Step 2: Install Dependencies
```bash
npm install
```

This will install:
- express (Web framework)
- cors (Cross-origin support)
- sqlite3 (Database)
- bcryptjs (Password encryption)
- jsonwebtoken (Authentication)
- And other required packages

### Step 3: Start the Server
```bash
npm start
```

You should see:
```
SCCMS Backend running on http://localhost:5000
Connected to SQLite database
Database tables initialized
```

### Step 4: Open in Browser
Navigate to:
```
http://localhost:5000
```

### Step 5: Sign Up & Get Started
1. Click "Sign Up" on the login page
2. Create a new account with:
   - Full Name
   - Email
   - Password
3. Click "Create Account"
4. Login with your credentials
5. Start managing your changes and configurations!

## Default Test Accounts

You can create test accounts or use these demo credentials (after first time running):

**Account 1:**
- Email: demo@example.com
- Password: demo123

**Account 2:**
- Email: manager@example.com
- Password: manager123

*Note: These will need to be created first through the Sign Up process*

## Features Available

### 📊 Dashboard
- Overview statistics
- Recent changes list
- Status distribution chart

### 📋 Change Management
- Create new change requests
- View all changes
- Update change status
- Filter by status and priority
- Detailed change view

### ⚙️ Configuration Management
- Add configuration items
- Edit existing configurations
- Version history
- Organization by product

### 📈 Analytics
- Change efficiency metrics
- Failure rate tracking
- Trend analysis
- Change type distribution

### ℹ️ About
- System information
- Metric formulas
- Future roadmap

## Troubleshooting

### Problem: "Cannot find module 'express'"
**Solution:**
```bash
npm install
```

### Problem: "Port 5000 already in use"
**Solution (Windows):**
```bash
netstat -ano | findstr :5000
taskkill /PID <number> /F
```

Or change port in `server.js` line ~18:
```javascript
const PORT = 3000; // Change to any available port
```

### Problem: "Database error"
**Solution:**
```bash
# Delete the database file
del backend\scm.db
# Restart the server (it will recreate the database)
```

### Problem: "Blank page or 404 error"
**Solutions:**
- Make sure the backend is running
- Check browser console (F12) for errors
- Verify URL is http://localhost:5000 (not https)
- Clear browser cache (Ctrl+Shift+Delete)

## Next Steps

1. ✅ **Configure Products** - Add your software products
2. ✅ **Create Teams** - Set up user accounts for team members
3. ✅ **Submit Changes** - Create and track software changes
4. ✅ **Monitor Analytics** - View performance metrics
5. ✅ **Export Reports** - Generate change reports

## System Requirements

- **RAM:** Minimum 512MB (recommended 2GB+)
- **Storage:** 100MB for application + database
- **Browser:** Chrome, Firefox, Safari, Edge (latest versions)
- **Node.js:** v14 or higher
- **Internet:** Required for API calls

## Tips for Best Experience

1. **Use Latest Browser** - Ensures all features work correctly
2. **Enable JavaScript** - Required for the application
3. **Allow Notifications** - Get updates (when implemented)
4. **Use Strong Passwords** - Protect your account
5. **Regular Backups** - Backup your database regularly

## Additional Commands

### Development Mode with Auto-Reload
```bash
npm install -g nodemon
nodemon server.js
```

### View Database Contents
```bash
sqlite3 backend/scm.db
.tables
SELECT * FROM users;
.quit
```

### Reset Everything
```bash
# Delete database
del backend\scm.db
# Delete node_modules
rmdir /s node_modules
# Reinstall
npm install
npm start
```

## Support

For issues or questions:
1. Check the README.md for detailed documentation
2. Review the troubleshooting section above
3. Check browser console for error messages (F12)
4. Verify all dependencies are installed (npm install)

## Version Info

- **SCCMS Version:** 1.0.0
- **Release Date:** 2025
- **Status:** Production Ready

---

Happy Change Management! 🚀
