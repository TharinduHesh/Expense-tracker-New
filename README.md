# 💰 Advanced Expense Tracker

A comprehensive full-stack expense tracking application with AI-powered insights, budgeting, analytics, and multi-currency support.

![Tech Stack](https://img.shields.io/badge/MySQL-4479A1?style=for-the-badge&logo=mysql&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)

## ✨ Features

### 🔹 Core Features
- ✅ **Transaction Management**: Track income and expenses with detailed categorization
- ✅ **Advanced Category System**: Custom categories with sub-categories, icons, and color coding
- ✅ **Smart Filters & Search**: Filter by date range, category, amount, type, and search descriptions
- ✅ **Budget Planning**: Set monthly budgets per category with real-time tracking
- ✅ **Budget Alerts**: Email/in-app notifications at 80% and 100% budget usage
- ✅ **Recurring Transactions**: Auto-process monthly subscriptions and salary entries

### 📊 Data & Analytics
- ✅ **Analytics Dashboard**: Daily, weekly, monthly spending trends
- ✅ **Category Breakdown**: Pie charts showing spending distribution
- ✅ **Income vs Expense Comparison**: Line and bar charts for trend analysis
- ✅ **Savings Rate Calculation**: Automatic calculation of savings percentage
- ✅ **AI-Based Insights**: Smart spending pattern detection and suggestions
- ✅ **Export & Import**: CSV, Excel (.xlsx), and PDF export support

### 🚀 Advanced Features
- ✅ **Multi-Currency Support**: Support for USD, EUR, GBP, INR, JPY, AUD, CAD, CNY
- ✅ **User Authentication**: Secure login/register with JWT and bcrypt password hashing
- ✅ **Role-Based Access**: User and Admin roles
- ✅ **Dark/Light Mode**: Theme persistence with system preference detection
- ✅ **Responsive UI**: Mobile-friendly design with Tailwind CSS
- ✅ **Email Notifications**: Budget alerts and welcome emails
- ✅ **Automated Cron Jobs**: Daily recurring transaction processing

## 🛠️ Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MySQL** - Relational database
- **Sequelize** - ORM for MySQL
- **JWT** - Authentication
- **Bcrypt** - Password hashing
- **Nodemailer** - Email service
- **Node-cron** - Scheduled tasks
- **ExcelJS & PDFKit** - File generation

### Frontend
- **React 18** - UI library
- **React Router** - Navigation
- **Axios** - HTTP client
- **Chart.js & React-Chartjs-2** - Data visualization
- **Tailwind CSS** - Styling
- **React Hot Toast** - Notifications
- **React Icons** - Icon library
- **Date-fns** - Date utilities

## 📦 Installation

### Prerequisites
- Node.js (v14 or higher)
- MySQL Server
- npm or yarn

### 1. Clone the repository
```bash
git clone <repository-url>
cd expense-tracker
```

### 2. Install dependencies

#### Backend
```bash
npm install
```

#### Frontend
```bash
cd client
npm install
cd ..
```

### 3. Environment Configuration

Create a `.env` file in the root directory:

```env
PORT=5000
DB_NAME=expense_tracker
DB_USER=root
DB_PASS=your_password
DB_HOST=localhost
JWT_SECRET=your_jwt_secret_key_here_change_in_production
JWT_EXPIRE=7d
NODE_ENV=development

# Email Configuration (optional)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# Frontend URL
CLIENT_URL=http://localhost:3000
```

### 4. Start MongoDB

Make sure MongoDB is running:
```bash
# If using local MongoDB
mongod
```

### 5. Run the application

#### Development Mode (Backend + Frontend)
```bash
npm run dev
```

#### Run separately

**Backend only:**
```bash
npm run server
```

**Frontend only:**
```bash
npm run client
```

### 6. Access the application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/api

## 📱 Usage

### 1. Register/Login
- Create a new account or login with existing credentials
- Passwords are securely hashed using bcrypt

### 2. Dashboard
- View summary cards: Total Income, Expenses, Balance, Transaction Count
- See recent transactions
- Get AI-powered spending insights

### 3. Manage Transactions
- Add income/expense transactions
- Select category, amount, description, date
- Filter transactions by type, category, date range, amount
- Search transactions by description
- Export data to CSV, Excel, or PDF

### 4. Categories
- Create custom expense and income categories
- Choose icons and colors
- Organize transactions better

### 5. Budgets
- Set monthly budgets for expense categories
- Track spending with visual progress bars
- Receive alerts at 80% and 100% usage
- Monitor budget status in real-time

### 6. Analytics
- View pie charts for category distribution
- Analyze income vs expense trends
- Compare monthly performance
- Get predictive insights

### 7. Settings
- Update profile information
- Change currency preference
- Toggle dark/light theme
- Manage notification preferences

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/update` - Update profile

### Transactions
- `GET /api/transactions` - Get all transactions (with filters)
- `GET /api/transactions/:id` - Get single transaction
- `POST /api/transactions` - Create transaction
- `PUT /api/transactions/:id` - Update transaction
- `DELETE /api/transactions/:id` - Delete transaction
- `GET /api/transactions/stats/summary` - Get summary

### Categories
- `GET /api/categories` - Get all categories
- `POST /api/categories` - Create category
- `PUT /api/categories/:id` - Update category
- `DELETE /api/categories/:id` - Delete category

### Budgets
- `GET /api/budgets` - Get all budgets
- `POST /api/budgets` - Create budget
- `PUT /api/budgets/:id` - Update budget
- `DELETE /api/budgets/:id` - Delete budget
- `GET /api/budgets/check/:categoryId` - Check budget status

### Recurring Transactions
- `GET /api/recurring` - Get all recurring transactions
- `POST /api/recurring` - Create recurring transaction
- `PUT /api/recurring/:id` - Update recurring transaction
- `DELETE /api/recurring/:id` - Delete recurring transaction

### Analytics
- `GET /api/analytics/overview` - Get overview analytics
- `GET /api/analytics/category-breakdown` - Get spending by category
- `GET /api/analytics/trends` - Get spending trends
- `GET /api/analytics/insights` - Get AI insights
- `GET /api/analytics/comparison` - Get monthly comparison

### Export
- `GET /api/export/csv` - Export to CSV
- `GET /api/export/excel` - Export to Excel
- `GET /api/export/pdf` - Export to PDF

## 🏗️ Project Structure

```
expense-tracker/
├── server/
│   ├── index.js                 # Express server setup
│   ├── models/                  # MySQL Sequelize models
│   │   ├── User.js
│   │   ├── Transaction.js
│   │   ├── Category.js
│   │   ├── Budget.js
│   │   └── RecurringTransaction.js
│   ├── routes/                  # API routes
│   │   ├── auth.js
│   │   ├── transactions.js
│   │   ├── categories.js
│   │   ├── budgets.js
│   │   ├── recurring.js
│   │   ├── analytics.js
│   │   └── export.js
│   ├── middleware/              # Custom middleware
│   │   └── auth.js
│   └── utils/                   # Utility functions
│       ├── validators.js
│       ├── emailService.js
│       └── recurringProcessor.js
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/          # React components
│   │   │   └── Layout.js
│   │   ├── pages/               # Page components
│   │   │   ├── Login.js
│   │   │   ├── Register.js
│   │   │   ├── Dashboard.js
│   │   │   ├── Transactions.js
│   │   │   ├── Categories.js
│   │   │   ├── Budgets.js
│   │   │   ├── Analytics.js
│   │   │   └── Settings.js
│   │   ├── context/             # React context
│   │   │   ├── AuthContext.js
│   │   │   └── ThemeContext.js
│   │   ├── utils/               # Utilities
│   │   │   └── api.js
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
├── package.json
├── .env.example
└── README.md
```

## 🔐 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Protected API routes
- Input validation with express-validator
- CORS configuration
- Environment variable protection

## 🚀 Future Enhancements

- [ ] Receipt upload & OCR scanning
- [ ] Voice expense entry
- [ ] Family/shared expense mode
- [ ] Financial goals tracking
- [ ] Tax report generation
- [ ] Two-factor authentication
- [ ] Cloud sync & backup
- [ ] PWA (Progressive Web App) support
- [ ] Real-time currency exchange rates
- [ ] Bank statement import

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is open source and available under the MIT License.

## 👨‍💻 Author

Created with ❤️ for managing finances better

## 📞 Support

For support, email support@expensetracker.com or create an issue in the repository.

---

**Happy Tracking! 💰📊**
