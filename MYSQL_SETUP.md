# MySQL Setup for Expense Tracker

## Option 1: Install MySQL Locally

### Download and Install:
1. Download MySQL from: https://dev.mysql.com/downloads/installer/
2. Run the installer (choose "MySQL Server" + "MySQL Workbench")
3. During setup, set root password (or leave blank for no password)
4. Start MySQL service

### Create Database:
```sql
-- Open MySQL Workbench or command line and run:
CREATE DATABASE expense_tracker;
```

### Configure Connection (Optional):
Create a `.env` file in the project root with your MySQL credentials:
```
DB_NAME=expense_tracker
DB_USER=root
DB_PASS=your_password_here
DB_HOST=localhost
```

If you don't create a `.env` file, it will use defaults:
- Host: localhost
- User: root
- Password: (empty)
- Database: expense_tracker

---

## Option 2: Use MySQL in Docker (Easiest)

```bash
# Start MySQL in Docker
docker run --name mysql-expense-tracker \
  -e MYSQL_ROOT_PASSWORD=password \
  -e MYSQL_DATABASE=expense_tracker \
  -p 3306:3306 \
  -d mysql:8

# Then update .env file:
DB_PASS=password
```

---

## Option 3: Use Free Cloud MySQL

### PlanetScale (Free):
1. Sign up at https://planetscale.com/
2. Create a new database
3. Get connection string
4. Add to `.env`:
```
DB_NAME=your_db_name
DB_USER=your_username
DB_PASS=your_password
DB_HOST=your_host
```

### AWS RDS Free Tier:
1. Sign up for AWS
2. Create RDS MySQL instance (Free Tier)
3. Configure security groups
4. Use connection details in `.env`

---

## After Setup:

1. **Seed the database:**
```bash
node server/seed.js
```

2. **Start the application:**
```bash
npm run dev
```

The application will:
- Connect to MySQL
- Create all tables automatically
- Seed with sample data (categories, accounts, transactions)

---

## Troubleshooting:

### Connection Refused:
- Make sure MySQL service is running
- Check port 3306 is not blocked
- Verify credentials in `.env`

### Access Denied:
- Check username and password
- Grant privileges: `GRANT ALL PRIVILEGES ON expense_tracker.* TO 'root'@'localhost';`

### Database doesn't exist:
- Run: `CREATE DATABASE expense_tracker;` in MySQL
