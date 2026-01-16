<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../middleware/auth.php';

$userId = AuthMiddleware::getUserId();
$database = new Database();
$db = $database->getConnection();

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        if (isset($_GET['id'])) {
            $query = "SELECT b.*, c.name as categoryName, c.color as categoryColor, c.icon as categoryIcon
                      FROM budgets b
                      LEFT JOIN categories c ON b.categoryId = c.id
                      WHERE b.id = :id AND b.userId = :userId";
            $stmt = $db->prepare($query);
            $stmt->bindParam(':id', $_GET['id']);
            $stmt->bindParam(':userId', $userId);
            $stmt->execute();
            
            if ($stmt->rowCount() > 0) {
                sendResponse(200, $stmt->fetch(PDO::FETCH_ASSOC));
            } else {
                sendError(404, 'Budget not found');
            }
        } else {
            $query = "SELECT b.*, c.name as categoryName, c.color as categoryColor, c.icon as categoryIcon,
                      (SELECT COALESCE(SUM(t.amount), 0) 
                       FROM transactions t 
                       WHERE t.categoryId = b.categoryId 
                       AND t.type = 'expense'
                       AND t.date >= b.startDate 
                       AND t.date <= b.endDate
                       AND t.userId = b.userId) as spent
                      FROM budgets b
                      LEFT JOIN categories c ON b.categoryId = c.id
                      WHERE b.userId = :userId AND b.isActive = 1
                      ORDER BY b.startDate DESC";
            
            $stmt = $db->prepare($query);
            $stmt->bindParam(':userId', $userId);
            $stmt->execute();
            sendResponse(200, $stmt->fetchAll(PDO::FETCH_ASSOC));
        }
        break;

    case 'POST':
        $data = json_decode(file_get_contents("php://input"));
        
        if (empty($data->categoryId) || empty($data->amount) || empty($data->startDate) || empty($data->endDate)) {
            sendError(400, 'CategoryId, amount, startDate, and endDate are required');
        }
        
        try {
            $query = "INSERT INTO budgets (categoryId, amount, period, startDate, endDate, userId, alertThreshold, isActive)
                      VALUES (:categoryId, :amount, :period, :startDate, :endDate, :userId, :alertThreshold, :isActive)";
            
            $stmt = $db->prepare($query);
            $stmt->bindParam(':categoryId', $data->categoryId);
            $stmt->bindParam(':amount', $data->amount);
            $period = $data->period ?? 'monthly';
            $stmt->bindParam(':period', $period);
            $stmt->bindParam(':startDate', $data->startDate);
            $stmt->bindParam(':endDate', $data->endDate);
            $stmt->bindParam(':userId', $userId);
            $alertThreshold = $data->alertThreshold ?? 80;
            $stmt->bindParam(':alertThreshold', $alertThreshold);
            $isActive = $data->isActive ?? true;
            $stmt->bindParam(':isActive', $isActive, PDO::PARAM_BOOL);
            
            if ($stmt->execute()) {
                $budgetId = $db->lastInsertId();
                sendResponse(201, ['id' => $budgetId], 'Budget created successfully');
            } else {
                sendError(500, 'Failed to create budget');
            }
        } catch (Exception $e) {
            sendError(500, 'Server error: ' . $e->getMessage());
        }
        break;

    case 'PUT':
        if (!isset($_GET['id'])) {
            sendError(400, 'Budget ID is required');
        }
        
        $data = json_decode(file_get_contents("php://input"));
        
        try {
            $query = "UPDATE budgets SET 
                      categoryId = :categoryId, amount = :amount, period = :period,
                      startDate = :startDate, endDate = :endDate, 
                      alertThreshold = :alertThreshold, isActive = :isActive
                      WHERE id = :id AND userId = :userId";
            
            $stmt = $db->prepare($query);
            $stmt->bindParam(':categoryId', $data->categoryId);
            $stmt->bindParam(':amount', $data->amount);
            $stmt->bindParam(':period', $data->period);
            $stmt->bindParam(':startDate', $data->startDate);
            $stmt->bindParam(':endDate', $data->endDate);
            $stmt->bindParam(':alertThreshold', $data->alertThreshold);
            $stmt->bindParam(':isActive', $data->isActive, PDO::PARAM_BOOL);
            $stmt->bindParam(':id', $_GET['id']);
            $stmt->bindParam(':userId', $userId);
            
            if ($stmt->execute()) {
                sendResponse(200, null, 'Budget updated successfully');
            } else {
                sendError(500, 'Failed to update budget');
            }
        } catch (Exception $e) {
            sendError(500, 'Server error: ' . $e->getMessage());
        }
        break;

    case 'DELETE':
        if (!isset($_GET['id'])) {
            sendError(400, 'Budget ID is required');
        }
        
        try {
            $query = "DELETE FROM budgets WHERE id = :id AND userId = :userId";
            $stmt = $db->prepare($query);
            $stmt->bindParam(':id', $_GET['id']);
            $stmt->bindParam(':userId', $userId);
            
            if ($stmt->execute()) {
                sendResponse(200, null, 'Budget deleted successfully');
            } else {
                sendError(500, 'Failed to delete budget');
            }
        } catch (Exception $e) {
            sendError(500, 'Server error: ' . $e->getMessage());
        }
        break;

    default:
        sendError(405, 'Method not allowed');
}
?>
