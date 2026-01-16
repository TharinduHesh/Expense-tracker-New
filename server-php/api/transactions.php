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
        // Get all transactions or single transaction
        if (isset($_GET['id'])) {
            $query = "SELECT t.*, c.name as categoryName, c.color as categoryColor, c.icon as categoryIcon,
                      a.name as accountName 
                      FROM transactions t
                      LEFT JOIN categories c ON t.categoryId = c.id
                      LEFT JOIN accounts a ON t.accountId = a.id
                      WHERE t.id = :id AND t.userId = :userId";
            $stmt = $db->prepare($query);
            $stmt->bindParam(':id', $_GET['id']);
            $stmt->bindParam(':userId', $userId);
            $stmt->execute();
            
            if ($stmt->rowCount() > 0) {
                $transaction = $stmt->fetch(PDO::FETCH_ASSOC);
                $transaction['tags'] = json_decode($transaction['tags'] ?? '[]');
                sendResponse(200, $transaction);
            } else {
                sendError(404, 'Transaction not found');
            }
        } else {
            // Get all transactions with filters
            $query = "SELECT t.*, c.name as categoryName, c.color as categoryColor, c.icon as categoryIcon,
                      a.name as accountName 
                      FROM transactions t
                      LEFT JOIN categories c ON t.categoryId = c.id
                      LEFT JOIN accounts a ON t.accountId = a.id
                      WHERE t.userId = :userId";
            
            // Add filters
            if (isset($_GET['type'])) {
                $query .= " AND t.type = :type";
            }
            if (isset($_GET['startDate'])) {
                $query .= " AND t.date >= :startDate";
            }
            if (isset($_GET['endDate'])) {
                $query .= " AND t.date <= :endDate";
            }
            if (isset($_GET['categoryId'])) {
                $query .= " AND t.categoryId = :categoryId";
            }
            
            $query .= " ORDER BY t.date DESC, t.id DESC";
            
            if (isset($_GET['limit'])) {
                $query .= " LIMIT :limit";
            }
            
            $stmt = $db->prepare($query);
            $stmt->bindParam(':userId', $userId);
            
            if (isset($_GET['type'])) {
                $stmt->bindParam(':type', $_GET['type']);
            }
            if (isset($_GET['startDate'])) {
                $stmt->bindParam(':startDate', $_GET['startDate']);
            }
            if (isset($_GET['endDate'])) {
                $stmt->bindParam(':endDate', $_GET['endDate']);
            }
            if (isset($_GET['categoryId'])) {
                $stmt->bindParam(':categoryId', $_GET['categoryId']);
            }
            if (isset($_GET['limit'])) {
                $limit = (int)$_GET['limit'];
                $stmt->bindParam(':limit', $limit, PDO::PARAM_INT);
            }
            
            $stmt->execute();
            $transactions = $stmt->fetchAll(PDO::FETCH_ASSOC);
            
            foreach ($transactions as &$transaction) {
                $transaction['tags'] = json_decode($transaction['tags'] ?? '[]');
            }
            
            sendResponse(200, $transactions);
        }
        break;

    case 'POST':
        // Create new transaction
        $data = json_decode(file_get_contents("php://input"));
        
        if (empty($data->type) || empty($data->amount) || empty($data->description)) {
            sendError(400, 'Type, amount, and description are required');
        }
        
        try {
            $query = "INSERT INTO transactions (type, amount, description, date, categoryId, accountId, userId, currency, paymentMethod, tags, notes)
                      VALUES (:type, :amount, :description, :date, :categoryId, :accountId, :userId, :currency, :paymentMethod, :tags, :notes)";
            
            $stmt = $db->prepare($query);
            $stmt->bindParam(':type', $data->type);
            $stmt->bindParam(':amount', $data->amount);
            $stmt->bindParam(':description', $data->description);
            $date = $data->date ?? date('Y-m-d H:i:s');
            $stmt->bindParam(':date', $date);
            $categoryId = $data->categoryId ?? null;
            $stmt->bindParam(':categoryId', $categoryId);
            $accountId = $data->accountId ?? null;
            $stmt->bindParam(':accountId', $accountId);
            $stmt->bindParam(':userId', $userId);
            $currency = $data->currency ?? 'USD';
            $stmt->bindParam(':currency', $currency);
            $paymentMethod = $data->paymentMethod ?? 'cash';
            $stmt->bindParam(':paymentMethod', $paymentMethod);
            $tags = json_encode($data->tags ?? []);
            $stmt->bindParam(':tags', $tags);
            $notes = $data->notes ?? null;
            $stmt->bindParam(':notes', $notes);
            
            if ($stmt->execute()) {
                $transactionId = $db->lastInsertId();
                sendResponse(201, ['id' => $transactionId], 'Transaction created successfully');
            } else {
                sendError(500, 'Failed to create transaction');
            }
        } catch (Exception $e) {
            sendError(500, 'Server error: ' . $e->getMessage());
        }
        break;

    case 'PUT':
        // Update transaction
        if (!isset($_GET['id'])) {
            sendError(400, 'Transaction ID is required');
        }
        
        $data = json_decode(file_get_contents("php://input"));
        
        try {
            $query = "UPDATE transactions SET 
                      type = :type, amount = :amount, description = :description, 
                      date = :date, categoryId = :categoryId, accountId = :accountId,
                      currency = :currency, paymentMethod = :paymentMethod, 
                      tags = :tags, notes = :notes
                      WHERE id = :id AND userId = :userId";
            
            $stmt = $db->prepare($query);
            $stmt->bindParam(':type', $data->type);
            $stmt->bindParam(':amount', $data->amount);
            $stmt->bindParam(':description', $data->description);
            $stmt->bindParam(':date', $data->date);
            $categoryId = $data->categoryId ?? null;
            $stmt->bindParam(':categoryId', $categoryId);
            $accountId = $data->accountId ?? null;
            $stmt->bindParam(':accountId', $accountId);
            $stmt->bindParam(':currency', $data->currency);
            $stmt->bindParam(':paymentMethod', $data->paymentMethod);
            $tags = json_encode($data->tags ?? []);
            $stmt->bindParam(':tags', $tags);
            $notes = $data->notes ?? null;
            $stmt->bindParam(':notes', $notes);
            $stmt->bindParam(':id', $_GET['id']);
            $stmt->bindParam(':userId', $userId);
            
            if ($stmt->execute()) {
                sendResponse(200, null, 'Transaction updated successfully');
            } else {
                sendError(500, 'Failed to update transaction');
            }
        } catch (Exception $e) {
            sendError(500, 'Server error: ' . $e->getMessage());
        }
        break;

    case 'DELETE':
        // Delete transaction
        if (!isset($_GET['id'])) {
            sendError(400, 'Transaction ID is required');
        }
        
        try {
            $query = "DELETE FROM transactions WHERE id = :id AND userId = :userId";
            $stmt = $db->prepare($query);
            $stmt->bindParam(':id', $_GET['id']);
            $stmt->bindParam(':userId', $userId);
            
            if ($stmt->execute()) {
                sendResponse(200, null, 'Transaction deleted successfully');
            } else {
                sendError(500, 'Failed to delete transaction');
            }
        } catch (Exception $e) {
            sendError(500, 'Server error: ' . $e->getMessage());
        }
        break;

    default:
        sendError(405, 'Method not allowed');
}
?>
