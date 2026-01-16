<?php
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../config/config.php';
require_once __DIR__ . '/../../middleware/auth.php';

$userId = AuthMiddleware::getUserId();
$database = new Database();
$db = $database->getConnection();

try {
    $query = "SELECT id, name, email, currency, theme, emailNotifications, budgetAlerts, monthlyBudget 
              FROM users WHERE id = :userId";
    $stmt = $db->prepare($query);
    $stmt->bindParam(':userId', $userId);
    $stmt->execute();
    
    if ($stmt->rowCount() > 0) {
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        sendResponse(200, ['user' => $user], 'User retrieved successfully');
    } else {
        sendError(404, 'User not found');
    }
} catch (Exception $e) {
    sendError(500, 'Server error: ' . $e->getMessage());
}
?>
