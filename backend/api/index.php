<?php
// backend/api/index.php
// Simple front controller exposing CRUD classes over HTTP.
// Deploy under your PHP-enabled web server (e.g., Apache, Nginx+php-fpm).

require_once __DIR__ . '/../crud/Users.php';
require_once __DIR__ . '/../crud/Categories.php';
require_once __DIR__ . '/../crud/Accounts.php';
require_once __DIR__ . '/../crud/Transactions.php';
require_once __DIR__ . '/../crud/Budgets.php';
require_once __DIR__ . '/../crud/RecurringTransactions.php';

// CORS headers (modify origin in production)
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$method = $_SERVER['REQUEST_METHOD'];
$uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$script = $_SERVER['SCRIPT_NAME'];

// Extract path after the script name
$base = rtrim(dirname($script), '\/');
$path = preg_replace('#^' . preg_quote($base, '#') . '#', '', $uri);
$path = trim($path, '/');
$segments = $path === '' ? [] : explode('/', $path);

// Expecting requests like /api.php/users/123 or /users/123 depending on deployment
$resource = isset($segments[0]) && $segments[0] !== '' ? $segments[0] : null;
$id = isset($segments[1]) ? $segments[1] : null;

// Read JSON body
$input = json_decode(file_get_contents('php://input'), true) ?: [];

function jsonResponse($data, $code = 200) {
    header('Content-Type: application/json');
    http_response_code($code);
    echo json_encode($data);
    exit;
}

try {
    switch ($resource) {
        case 'users':
            $svc = new Users();
            break;
        case 'categories':
            $svc = new Categories();
            break;
        case 'accounts':
            $svc = new Accounts();
            break;
        case 'transactions':
            $svc = new Transactions();
            break;
        case 'budgets':
            $svc = new Budgets();
            break;
        case 'recurring':
        case 'recurring_transactions':
            $svc = new RecurringTransactions();
            break;
        default:
            jsonResponse(['error' => 'Resource not found'], 404);
    }

    // Map HTTP methods
    if ($method === 'GET') {
        if ($id) {
            $result = $svc->getById($id);
            jsonResponse($result ?: ['error' => 'Not found'], $result ? 200 : 404);
        }
        // Support query param ?userId= or list all
        if (isset($_GET['userId']) && method_exists($svc, 'getAllByUser')) {
            $limit = isset($_GET['limit']) ? (int)$_GET['limit'] : 100;
            $offset = isset($_GET['offset']) ? (int)$_GET['offset'] : 0;
            $result = $svc->getAllByUser((int)$_GET['userId'], $limit, $offset);
            jsonResponse($result);
        }
        if (method_exists($svc, 'getAll')) {
            $limit = isset($_GET['limit']) ? (int)$_GET['limit'] : 100;
            $offset = isset($_GET['offset']) ? (int)$_GET['offset'] : 0;
            $result = $svc->getAll($limit, $offset);
            jsonResponse($result);
        }
        jsonResponse(['error'=>'No list method available for this resource'], 400);
    }

    if ($method === 'POST') {
        // Create
        if (method_exists($svc, 'create')) {
            // Use spread of expected fields by resource
            switch ($resource) {
                case 'users':
                    $newId = $svc->create($input['name'] ?? null, $input['email'] ?? null, $input['password'] ?? null, $input['currency'] ?? 'USD', $input['theme'] ?? 'system');
                    jsonResponse(['id' => $newId], 201);
                case 'categories':
                    $newId = $svc->create($input['name'] ?? null, $input['type'] ?? 'expense', $input['userId'] ?? null, $input['icon'] ?? '', $input['color'] ?? '#3b82f6', $input['parentCategoryId'] ?? null, $input['isDefault'] ?? false);
                    jsonResponse(['id' => $newId], 201);
                case 'accounts':
                    $newId = $svc->create($input['name'] ?? null, $input['type'] ?? 'cash', $input['accountType'] ?? 'asset', $input['balance'] ?? 0.0, $input['currency'] ?? 'USD', $input['icon'] ?? '', $input['color'] ?? '#10b981', $input['isActive'] ?? true, $input['isDefault'] ?? false, $input['userId'] ?? null);
                    jsonResponse(['id' => $newId], 201);
                case 'transactions':
                    $newId = $svc->create($input['userId'] ?? null, $input['type'] ?? 'expense', $input['amount'] ?? 0, $input['categoryId'] ?? null, $input['accountId'] ?? null, $input['description'] ?? '', $input['date'] ?? null, $input['currency'] ?? 'USD', $input['paymentMethod'] ?? 'cash', $input['tags'] ?? null, $input['notes'] ?? null, $input['recurringTransactionId'] ?? null);
                    jsonResponse(['id' => $newId], 201);
                case 'budgets':
                    $newId = $svc->create($input['userId'] ?? null, $input['categoryId'] ?? null, $input['amount'] ?? 0, $input['period'] ?? 'monthly', $input['startDate'] ?? null, $input['endDate'] ?? null, $input['alertThreshold'] ?? 80, $input['isActive'] ?? true);
                    jsonResponse(['id' => $newId], 201);
                case 'recurring':
                case 'recurring_transactions':
                    $newId = $svc->create($input['userId'] ?? null, $input['type'] ?? 'expense', $input['amount'] ?? 0, $input['categoryId'] ?? null, $input['description'] ?? '', $input['frequency'] ?? 'monthly', $input['startDate'] ?? null, $input['endDate'] ?? null, $input['nextDueDate'] ?? null, $input['dayOfMonth'] ?? null, $input['dayOfWeek'] ?? null, $input['isActive'] ?? true);
                    jsonResponse(['id' => $newId], 201);
            }
        }
        jsonResponse(['error' => 'Create not supported for this resource'], 400);
    }

    if ($method === 'PUT' || $method === 'PATCH') {
        if (!$id) jsonResponse(['error'=>'Missing id for update'], 400);
        if (method_exists($svc, 'update')) {
            $ok = $svc->update($id, $input);
            jsonResponse(['success' => (bool)$ok]);
        }
        jsonResponse(['error' => 'Update not supported for this resource'], 400);
    }

    if ($method === 'DELETE') {
        if (!$id) jsonResponse(['error'=>'Missing id for delete'], 400);
        if (method_exists($svc, 'delete')) {
            $ok = $svc->delete($id);
            jsonResponse(['success' => (bool)$ok]);
        }
        jsonResponse(['error' => 'Delete not supported for this resource'], 400);
    }

    jsonResponse(['error' => 'Method not allowed'], 405);

} catch (Throwable $e) {
    jsonResponse(['error' => $e->getMessage()], 500);
}
