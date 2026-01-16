# Expense Tracker Setup Guide

## Quick Start

### Step 1: Install Dependencies

```powershell
# Install backend dependencies
npm install

# Install frontend dependencies
cd client
npm install
cd ..
```

### Step 2: Setup Environment Variables

```powershell
# Copy the example environment file
Copy-Item .env.example .env

# Edit .env file with your configuration
notepad .env
```

**Important:** Update these values in `.env`:
- `DB_NAME`, `DB_USER`, `DB_PASS`, `DB_HOST` - Your MySQL connection details
- `JWT_SECRET` - A secure random string for JWT signing
- Email settings (if you want notifications)

### Step 3: Start MySQL Server

**Option A: Local MySQL**
```powershell
# Make sure MySQL service is running
# Check in Services (services.msc) or use MySQL Workbench
```

**Option B: Remote MySQL**
- Use a cloud MySQL service or remote server
- Update `DB_HOST`, `DB_USER`, `DB_PASS` in `.env`

### Step 4: Run the Application

**Option 1: Run everything together (Recommended)**
```powershell
npm run dev
```

**Option 2: Run separately**

Terminal 1 (Backend):
```powershell
npm run server
```

Terminal 2 (Frontend):
```powershell
npm run client
```

### Step 5: Access the Application

- **Frontend**: Open http://localhost:3000 in your browser
- **Backend API**: http://localhost:5000/api

### Step 6: Create Your Account

1. Click "Sign up" on the login page
2. Fill in your details
3. Start tracking your expenses!

## Default Features Available

✅ Transaction Management (Income/Expense)
✅ Custom Categories with Icons & Colors
✅ Budget Setting & Tracking with Alerts
✅ Analytics Dashboard with Charts
✅ AI-Powered Spending Insights
✅ Export to CSV/Excel/PDF
✅ Dark/Light Theme
✅ Multi-Currency Support
✅ Email Notifications
✅ Recurring Transactions

## Troubleshooting

### MySQL Connection Error
- Make sure MySQL service is running
- Check if the connection details in `.env` are correct
- Verify database `expense_tracker` exists (it will be created automatically)

### Port Already in Use
- Frontend (3000): Change in `client/package.json`
- Backend (5000): Change `PORT` in `.env`

### Dependencies Issues
```powershell
# Clear node_modules and reinstall
Remove-Item -Recurse -Force node_modules
Remove-Item -Recurse -Force client\node_modules
npm install
cd client
npm install
```

## Email Configuration (Optional)

To enable budget alerts and welcome emails:

1. Use Gmail:
   - Enable 2-factor authentication
   - Create an App Password: https://myaccount.google.com/apppasswords
   - Update `.env`:
     ```
     EMAIL_HOST=smtp.gmail.com
     EMAIL_PORT=587
     EMAIL_USER=your-email@gmail.com
     EMAIL_PASS=your-app-password
     ```

## Production Deployment

### Backend
- Set `NODE_ENV=production` in `.env`
- Use a strong `JWT_SECRET`
- Use MongoDB Atlas for database
- Deploy to Heroku, Railway, or DigitalOcean

### Frontend
```powershell
cd client
npm run build
```
- Serve the `client/build` folder
- Update API URL in production

## Need Help?

Check the main README.md for detailed documentation and API endpoints.

Happy Tracking! 💰
