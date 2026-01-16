<?php
require_once 'config/config.php';
require_once 'config/database.php';

setCORSHeaders();

// Get the request URI and method
$requestUri = $_SERVER['REQUEST_URI'];
$requestMethod = $_SERVER['REQUEST_METHOD'];

// Remove base path and query string
$path = parse_url($requestUri, PHP_URL_PATH);
$path = str_replace('/server-php', '', $path);

// Route requests
switch (true) {
    // Auth routes
    case preg_match('#^/api/auth/login$#', $path) && $requestMethod === 'POST':
        require_once 'api/auth/login.php';
        break;
    
    case preg_match('#^/api/auth/register$#', $path) && $requestMethod === 'POST':
        require_once 'api/auth/register.php';
        break;
    
    case preg_match('#^/api/auth/me$#', $path) && $requestMethod === 'GET':
        require_once 'api/auth/me.php';
        break;
    
    case preg_match('#^/api/auth/profile$#', $path) && $requestMethod === 'PUT':
        require_once 'api/auth/profile.php';
        break;

    // Transaction routes
    case preg_match('#^/api/transactions$#', $path):
        require_once 'api/transactions.php';
        break;
    
    case preg_match('#^/api/transactions/(\d+)$#', $path, $matches):
        $_GET['id'] = $matches[1];
        require_once 'api/transactions.php';
        break;

    // Category routes
    case preg_match('#^/api/categories$#', $path):
        require_once 'api/categories.php';
        break;
    
    case preg_match('#^/api/categories/(\d+)$#', $path, $matches):
        $_GET['id'] = $matches[1];
        require_once 'api/categories.php';
        break;

    // Account routes
    case preg_match('#^/api/accounts$#', $path):
        require_once 'api/accounts.php';
        break;
    
    case preg_match('#^/api/accounts/(\d+)$#', $path, $matches):
        $_GET['id'] = $matches[1];
        require_once 'api/accounts.php';
        break;

    // Budget routes
    case preg_match('#^/api/budgets$#', $path):
        require_once 'api/budgets.php';
        break;
    
    case preg_match('#^/api/budgets/(\d+)$#', $path, $matches):
        $_GET['id'] = $matches[1];
        require_once 'api/budgets.php';
        break;

    // Analytics routes
    case preg_match('#^/api/analytics/summary$#', $path):
        require_once 'api/analytics/summary.php';
        break;
    
    case preg_match('#^/api/analytics/trends$#', $path):
        require_once 'api/analytics/trends.php';
        break;

    // Default - Not Found
    default:
        sendError(404, 'Endpoint not found');
        break;
}
?>
