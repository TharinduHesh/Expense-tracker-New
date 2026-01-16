# PHP Backend for Expense Tracker

This is a complete PHP backend implementation for the Expense Tracker application.

## Requirements

- PHP 7.4 or higher
- MySQL 8.0 or higher
- Apache/Nginx web server (or PHP built-in server for development)

## Setup

1. **Database Configuration**
   - Update credentials in `config/database.php`
   - Make sure MySQL database is created and tables are set up

2. **Run with PHP Built-in Server**
   ```bash
   cd server-php
   php -S localhost:8000
   ```

3. **Or configure with Apache/Nginx**
   - Point document root to `server-php` directory
   - Enable `.htaccess` (Apache) or configure URL rewriting (Nginx)

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration

### Transactions
- `GET /api/transactions` - Get all transactions
- `GET /api/transactions/{id}` - Get single transaction
- `POST /api/transactions` - Create transaction
- `PUT /api/transactions/{id}` - Update transaction
- `DELETE /api/transactions/{id}` - Delete transaction

### Categories
- `GET /api/categories` - Get all categories
- `GET /api/categories/{id}` - Get single category
- `POST /api/categories` - Create category
- `PUT /api/categories/{id}` - Update category
- `DELETE /api/categories/{id}` - Delete category

### Accounts
- `GET /api/accounts` - Get all accounts
- `GET /api/accounts/{id}` - Get single account
- `POST /api/accounts` - Create account
- `PUT /api/accounts/{id}` - Update account
- `DELETE /api/accounts/{id}` - Delete account

### Budgets
- `GET /api/budgets` - Get all budgets
- `GET /api/budgets/{id}` - Get single budget
- `POST /api/budgets` - Create budget
- `PUT /api/budgets/{id}` - Update budget
- `DELETE /api/budgets/{id}` - Delete budget

### Analytics
- `GET /api/analytics/summary` - Get financial summary
- `GET /api/analytics/trends` - Get spending trends

## Authentication

All endpoints (except login/register) require JWT authentication.
Include the token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

## Frontend Integration

Update the React frontend API URL in `client/src/utils/api.js`:
```javascript
const API_URL = 'http://localhost:8000/api';
```

## Test Login

Default user credentials:
- Email: `user@expense-tracker.com`
- Password: any password (for demo purposes)
