<?php
// JWT Configuration
define('JWT_SECRET', 'expense_tracker_secret_key_2026_change_in_production');
define('JWT_EXPIRE', 7 * 24 * 60 * 60); // 7 days in seconds

// CORS Configuration
define('ALLOWED_ORIGIN', 'http://localhost:3000');

// Error Reporting
error_reporting(E_ALL);
ini_set('display_errors', 1);

// Timezone
date_default_timezone_set('UTC');

// Headers for API responses
function setCORSHeaders() {
    header("Access-Control-Allow-Origin: " . ALLOWED_ORIGIN);
    header("Content-Type: application/json; charset=UTF-8");
    header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
    header("Access-Control-Max-Age: 3600");
    header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");
    
    // Handle preflight requests
    if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
        http_response_code(200);
        exit();
    }
}

function sendResponse($status, $data = null, $message = null) {
    http_response_code($status);
    echo json_encode([
        'status' => $status,
        'message' => $message,
        'data' => $data
    ]);
    exit();
}

function sendError($status, $message) {
    sendResponse($status, null, $message);
}
?>
