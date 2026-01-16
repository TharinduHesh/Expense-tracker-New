# PHP Backend (Simple CRUD)

This folder contains a minimal PHP backend helper set: a PDO MySQL connection and CRUD classes for the main tables.

Files:
- `config/database.php` - PDO connection using `DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASS`, `DB_PORT` environment vars (or defaults)
- `crud/Users.php` - Basic user CRUD (hashes password with `password_hash`)
- `crud/Categories.php` - Category CRUD
- `crud/Accounts.php` - Account CRUD
- `crud/Transactions.php` - Transaction CRUD (handles JSON tags)
- `crud/Budgets.php` - Budget CRUD
- `crud/RecurringTransactions.php` - Recurring transaction CRUD

Usage:
1. Ensure your MySQL credentials are available via environment variables or edit `config/database.php` defaults.
2. Include a class and call methods. Example:

```php
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/crud/Users.php';

$u = new Users();
$newId = $u->create('Alice','alice@example.com','secret123');
$user = $u->getById($newId);
print_r($user);
```

Notes:
- These files provide simple direct DB access; they are not an HTTP API. If you want REST endpoints, create a front controller (index.php) and route requests to these classes.
- Passwords are hashed using `password_hash`. For JWT or session auth you will need to implement token/session logic.
- Date/time columns mirror the Sequelize table names from the Node app. You may need to adjust column names if your SQL schema differs.

Security:
- Use HTTPS in production.
- Sanitize and validate input before calling CRUD methods.
- Consider adding prepared-parameter checks and stricter permission checks.

## Running the PHP Backend (local)

Option A — PHP built-in server (quick test):

```powershell
# Serve the `backend` folder on port 8000
cd "c:\Users\ranas\Desktop\Tharindu\Expense Tracker\backend"
php -S localhost:8000
```

Then API endpoints are available under `http://localhost:8000/api/index.php/...` or, with our router, `http://localhost:8000/api/...`.

Option B — Apache (recommended for production/test):

1. Place this folder in your web root or configure a VirtualHost pointing to `backend/`.
2. Enable `mod_rewrite` and ensure `.htaccess` is allowed (`AllowOverride All`).
3. Use the example `backend/apache_vhost.conf` as a starting point.

Option C — Nginx + php-fpm:

Use `backend/nginx.conf` as a snippet for the `location /backend/` routing.

## Testing

Use the included PowerShell script `backend/test_api.ps1` or `curl` commands to exercise endpoints.

Example curl (create user):

```bash
curl -X POST "http://localhost:8000/api/users" -H "Content-Type: application/json" -d '{"name":"Tester","email":"t@example.com","password":"secret"}'
```


