# 📚 API Documentation

Base URL: `http://localhost:5000/api`

## Authentication

All protected routes require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

---

## 🔐 Auth Endpoints

### Register User
```http
POST /auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}

Response: 201 Created
{
  "success": true,
  "token": "jwt_token_here",
  "user": {
    "id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user",
    "currency": "USD",
    "theme": "system"
  }
}
```

### Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}

Response: 200 OK
{
  "success": true,
  "token": "jwt_token_here",
  "user": { ... }
}
```

### Get Current User
```http
GET /auth/me
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "user": { ... }
}
```

### Update Profile
```http
PUT /auth/update
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "John Updated",
  "currency": "EUR",
  "theme": "dark",
  "emailNotifications": true,
  "budgetAlerts": true
}

Response: 200 OK
{
  "success": true,
  "user": { ... }
}
```

---

## 💰 Transaction Endpoints

### Get All Transactions
```http
GET /transactions?type=expense&category=cat_id&startDate=2024-01-01&endDate=2024-12-31&search=netflix&page=1&limit=50
Authorization: Bearer <token>

Query Parameters:
- type: 'income' | 'expense'
- category: category_id
- startDate: ISO date
- endDate: ISO date
- minAmount: number
- maxAmount: number
- search: string
- page: number (default: 1)
- limit: number (default: 50)
- sortBy: string (default: '-date')

Response: 200 OK
{
  "success": true,
  "data": [
    {
      "_id": "trans_id",
      "type": "expense",
      "amount": 50.00,
      "category": {
        "_id": "cat_id",
        "name": "Food",
        "icon": "🍔",
        "color": "#ef4444"
      },
      "description": "Lunch at restaurant",
      "date": "2024-01-15T12:00:00Z",
      "currency": "USD",
      "paymentMethod": "card",
      "tags": ["dining"],
      "notes": "Business lunch"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 50,
    "total": 100,
    "pages": 2
  }
}
```

### Get Single Transaction
```http
GET /transactions/:id
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": { ... }
}
```

### Create Transaction
```http
POST /transactions
Authorization: Bearer <token>
Content-Type: application/json

{
  "type": "expense",
  "amount": 50.00,
  "category": "category_id",
  "description": "Grocery shopping",
  "date": "2024-01-15",
  "paymentMethod": "card",
  "tags": ["groceries", "weekly"],
  "notes": "Weekly shopping"
}

Response: 201 Created
{
  "success": true,
  "data": { ... }
}
```

### Update Transaction
```http
PUT /transactions/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "amount": 55.00,
  "description": "Updated description"
}

Response: 200 OK
{
  "success": true,
  "data": { ... }
}
```

### Delete Transaction
```http
DELETE /transactions/:id
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "message": "Transaction deleted successfully"
}
```

### Get Transaction Summary
```http
GET /transactions/stats/summary?startDate=2024-01-01&endDate=2024-12-31
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": {
    "income": 5000.00,
    "expense": 3000.00,
    "balance": 2000.00,
    "incomeCount": 10,
    "expenseCount": 50
  }
}
```

---

## 🏷️ Category Endpoints

### Get All Categories
```http
GET /categories?type=expense
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": [
    {
      "_id": "cat_id",
      "name": "Food & Dining",
      "type": "expense",
      "icon": "🍔",
      "color": "#ef4444",
      "parentCategory": null,
      "isDefault": true
    }
  ]
}
```

### Create Category
```http
POST /categories
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Online Shopping",
  "type": "expense",
  "icon": "🛒",
  "color": "#8b5cf6",
  "parentCategory": null
}

Response: 201 Created
{
  "success": true,
  "data": { ... }
}
```

### Update Category
```http
PUT /categories/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Updated Name",
  "icon": "📱",
  "color": "#3b82f6"
}

Response: 200 OK
{
  "success": true,
  "data": { ... }
}
```

### Delete Category
```http
DELETE /categories/:id
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "message": "Category deleted successfully"
}
```

---

## 💳 Budget Endpoints

### Get All Budgets
```http
GET /budgets?isActive=true
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": [
    {
      "_id": "budget_id",
      "category": {
        "_id": "cat_id",
        "name": "Food",
        "icon": "🍔",
        "color": "#ef4444"
      },
      "amount": 500.00,
      "period": "monthly",
      "startDate": "2024-01-01",
      "endDate": "2024-01-31",
      "alertThreshold": 80,
      "spent": 350.00,
      "remaining": 150.00,
      "percentage": 70.00
    }
  ]
}
```

### Create Budget
```http
POST /budgets
Authorization: Bearer <token>
Content-Type: application/json

{
  "category": "category_id",
  "amount": 500.00,
  "period": "monthly",
  "startDate": "2024-01-01",
  "endDate": "2024-01-31",
  "alertThreshold": 80
}

Response: 201 Created
{
  "success": true,
  "data": { ... }
}
```

### Update Budget
```http
PUT /budgets/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "amount": 600.00,
  "alertThreshold": 85
}

Response: 200 OK
{
  "success": true,
  "data": { ... }
}
```

### Check Budget Status
```http
GET /budgets/check/:categoryId
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "hasBudget": true,
  "budget": {
    "spent": 350.00,
    "remaining": 150.00,
    "percentage": 70.00,
    "isOverBudget": false
  }
}
```

---

## 🔁 Recurring Transaction Endpoints

### Get All Recurring Transactions
```http
GET /recurring?isActive=true
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": [
    {
      "_id": "recurring_id",
      "type": "expense",
      "amount": 9.99,
      "category": { ... },
      "description": "Netflix Subscription",
      "frequency": "monthly",
      "startDate": "2024-01-01",
      "nextDueDate": "2024-02-01",
      "dayOfMonth": 1,
      "isActive": true
    }
  ]
}
```

### Create Recurring Transaction
```http
POST /recurring
Authorization: Bearer <token>
Content-Type: application/json

{
  "type": "expense",
  "amount": 9.99,
  "category": "category_id",
  "description": "Netflix Subscription",
  "frequency": "monthly",
  "startDate": "2024-01-01",
  "dayOfMonth": 1
}

Response: 201 Created
{
  "success": true,
  "data": { ... }
}
```

### Update Recurring Transaction
```http
PUT /recurring/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "amount": 12.99,
  "isActive": true
}

Response: 200 OK
{
  "success": true,
  "data": { ... }
}
```

---

## 📊 Analytics Endpoints

### Get Overview
```http
GET /analytics/overview?period=month&startDate=2024-01-01&endDate=2024-12-31
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": {
    "period": {
      "start": "2024-01-01",
      "end": "2024-01-31"
    },
    "summary": {
      "totalIncome": 5000.00,
      "totalExpense": 3000.00,
      "balance": 2000.00,
      "transactionCount": 60,
      "avgIncome": 500.00,
      "avgExpense": 50.00,
      "savingsRate": "40.00"
    }
  }
}
```

### Get Category Breakdown
```http
GET /analytics/category-breakdown?type=expense&startDate=2024-01-01
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": [
    {
      "category": {
        "name": "Food",
        "icon": "🍔",
        "color": "#ef4444"
      },
      "total": 800.00,
      "count": 25,
      "average": 32.00,
      "percentage": "26.67"
    }
  ],
  "total": 3000.00
}
```

### Get Trends
```http
GET /analytics/trends?period=month&groupBy=day
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": [
    {
      "date": "2024-01-01",
      "income": 500.00,
      "expense": 150.00,
      "balance": 350.00
    }
  ]
}
```

### Get AI Insights
```http
GET /analytics/insights
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": [
    {
      "type": "increase",
      "category": { "name": "Food" },
      "message": "Your Food spending has increased by 15.5% compared to last month",
      "currentAmount": 800.00,
      "previousAmount": 693.00,
      "percentageChange": "15.5"
    },
    {
      "type": "highest",
      "category": { "name": "Food" },
      "message": "Food is your highest expense category, accounting for 26.7% of your total spending",
      "amount": 800.00,
      "percentage": "26.7"
    }
  ]
}
```

### Get Comparison
```http
GET /analytics/comparison?periods=6
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": [
    {
      "period": "Jan 2024",
      "income": 5000.00,
      "expense": 3000.00,
      "balance": 2000.00,
      "savingsRate": "40.00"
    }
  ]
}
```

---

## 📥 Export Endpoints

### Export to CSV
```http
GET /export/csv?startDate=2024-01-01&endDate=2024-12-31&type=expense
Authorization: Bearer <token>

Response: 200 OK (file download)
Content-Type: text/csv
Content-Disposition: attachment; filename="transactions-{timestamp}.csv"
```

### Export to Excel
```http
GET /export/excel?startDate=2024-01-01&endDate=2024-12-31
Authorization: Bearer <token>

Response: 200 OK (file download)
Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet
Content-Disposition: attachment; filename="transactions-{timestamp}.xlsx"
```

### Export to PDF
```http
GET /export/pdf?startDate=2024-01-01&endDate=2024-12-31
Authorization: Bearer <token>

Response: 200 OK (file download)
Content-Type: application/pdf
Content-Disposition: attachment; filename="transaction-report-{timestamp}.pdf"
```

---

## 🚨 Error Responses

### Validation Error
```json
{
  "success": false,
  "errors": [
    {
      "field": "email",
      "message": "Valid email is required"
    }
  ]
}
```

### Unauthorized
```json
{
  "success": false,
  "message": "Not authorized to access this route"
}
```

### Not Found
```json
{
  "success": false,
  "message": "Transaction not found"
}
```

### Server Error
```json
{
  "success": false,
  "message": "Internal Server Error"
}
```

---

## 📝 Notes

- All dates should be in ISO 8601 format
- All amounts are in the user's selected currency
- Pagination defaults: page=1, limit=50
- Default sorting: most recent first (-date)
- Protected routes require valid JWT token
- Tokens expire after 7 days (configurable)
