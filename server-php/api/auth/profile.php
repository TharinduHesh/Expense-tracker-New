<?php
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../config/config.php';
require_once __DIR__ . '/../../middleware/auth.php';

$userId = AuthMiddleware::getUserId();
$database = new Database();
$db = $database->getConnection();

$data = json_decode(file_get_contents("php://input"));

try {
    $query = "UPDATE users SET 
              name = :name, 
              currency = :currency, 
              theme = :theme, 
              emailNotifications = :emailNotifications, 
              budgetAlerts = :budgetAlerts, 
              monthlyBudget = :monthlyBudget
              WHERE id = :userId";
    
    $stmt = $db->prepare($query);
    $stmt->bindParam(':name', $data->name);
    $stmt->bindParam(':currency', $data->currency);
    $stmt->bindParam(':theme', $data->theme);
    $stmt->bindParam(':emailNotifications', $data->emailNotifications, PDO::PARAM_BOOL);
    $stmt->bindParam(':budgetAlerts', $data->budgetAlerts, PDO::PARAM_BOOL);
    $monthlyBudget = $data->monthlyBudget ?? 0;
    $stmt->bindParam(':monthlyBudget', $monthlyBudget);
    $stmt->bindParam(':userId', $userId);
    
    if ($stmt->execute()) {
        // Get updated user data
        $selectQuery = "SELECT id, name, email, currency, theme, emailNotifications, budgetAlerts, monthlyBudget 
                       FROM users WHERE id = :userId";
        $selectStmt = $db->prepare($selectQuery);
        $selectStmt->bindParam(':userId', $userId);
        $selectStmt->execute();
        $user = $selectStmt->fetch(PDO::FETCH_ASSOC);
        
        sendResponse(200, ['user' => $user], 'Profile updated successfully');
    } else {
        sendError(500, 'Failed to update profile');
    }
} catch (Exception $e) {
    sendError(500, 'Server error: ' . $e->getMessage());
}
?>
