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
            $query = "SELECT * FROM accounts WHERE id = :id AND userId = :userId";
            $stmt = $db->prepare($query);
            $stmt->bindParam(':id', $_GET['id']);
            $stmt->bindParam(':userId', $userId);
            $stmt->execute();
            
            if ($stmt->rowCount() > 0) {
                sendResponse(200, $stmt->fetch(PDO::FETCH_ASSOC));
            } else {
                sendError(404, 'Account not found');
            }
        } else {
            $query = "SELECT * FROM accounts WHERE userId = :userId ORDER BY isDefault DESC, name ASC";
            $stmt = $db->prepare($query);
            $stmt->bindParam(':userId', $userId);
            $stmt->execute();
            sendResponse(200, $stmt->fetchAll(PDO::FETCH_ASSOC));
        }
        break;

    case 'POST':
        $data = json_decode(file_get_contents("php://input"));
        
        if (empty($data->name) || empty($data->type) || empty($data->accountType)) {
            sendError(400, 'Name, type, and accountType are required');
        }
        
        try {
            $query = "INSERT INTO accounts (name, type, accountType, balance, creditLimit, icon, color, currency, isActive, isDefault, userId, notes)
                      VALUES (:name, :type, :accountType, :balance, :creditLimit, :icon, :color, :currency, :isActive, :isDefault, :userId, :notes)";
            
            $stmt = $db->prepare($query);
            $stmt->bindParam(':name', $data->name);
            $stmt->bindParam(':type', $data->type);
            $stmt->bindParam(':accountType', $data->accountType);
            $balance = $data->balance ?? 0;
            $stmt->bindParam(':balance', $balance);
            $creditLimit = $data->creditLimit ?? 0;
            $stmt->bindParam(':creditLimit', $creditLimit);
            $icon = $data->icon ?? '💳';
            $stmt->bindParam(':icon', $icon);
            $color = $data->color ?? '#3B82F6';
            $stmt->bindParam(':color', $color);
            $currency = $data->currency ?? 'USD';
            $stmt->bindParam(':currency', $currency);
            $isActive = $data->isActive ?? true;
            $stmt->bindParam(':isActive', $isActive, PDO::PARAM_BOOL);
            $isDefault = $data->isDefault ?? false;
            $stmt->bindParam(':isDefault', $isDefault, PDO::PARAM_BOOL);
            $stmt->bindParam(':userId', $userId);
            $notes = $data->notes ?? null;
            $stmt->bindParam(':notes', $notes);
            
            if ($stmt->execute()) {
                $accountId = $db->lastInsertId();
                sendResponse(201, ['id' => $accountId], 'Account created successfully');
            } else {
                sendError(500, 'Failed to create account');
            }
        } catch (Exception $e) {
            sendError(500, 'Server error: ' . $e->getMessage());
        }
        break;

    case 'PUT':
        if (!isset($_GET['id'])) {
            sendError(400, 'Account ID is required');
        }
        
        $data = json_decode(file_get_contents("php://input"));
        
        try {
            $query = "UPDATE accounts SET 
                      name = :name, type = :type, accountType = :accountType, 
                      balance = :balance, creditLimit = :creditLimit, icon = :icon, 
                      color = :color, currency = :currency, isActive = :isActive, 
                      isDefault = :isDefault, notes = :notes
                      WHERE id = :id AND userId = :userId";
            
            $stmt = $db->prepare($query);
            $stmt->bindParam(':name', $data->name);
            $stmt->bindParam(':type', $data->type);
            $stmt->bindParam(':accountType', $data->accountType);
            $stmt->bindParam(':balance', $data->balance);
            $stmt->bindParam(':creditLimit', $data->creditLimit);
            $stmt->bindParam(':icon', $data->icon);
            $stmt->bindParam(':color', $data->color);
            $stmt->bindParam(':currency', $data->currency);
            $stmt->bindParam(':isActive', $data->isActive, PDO::PARAM_BOOL);
            $stmt->bindParam(':isDefault', $data->isDefault, PDO::PARAM_BOOL);
            $notes = $data->notes ?? null;
            $stmt->bindParam(':notes', $notes);
            $stmt->bindParam(':id', $_GET['id']);
            $stmt->bindParam(':userId', $userId);
            
            if ($stmt->execute()) {
                sendResponse(200, null, 'Account updated successfully');
            } else {
                sendError(500, 'Failed to update account');
            }
        } catch (Exception $e) {
            sendError(500, 'Server error: ' . $e->getMessage());
        }
        break;

    case 'DELETE':
        if (!isset($_GET['id'])) {
            sendError(400, 'Account ID is required');
        }
        
        try {
            $query = "DELETE FROM accounts WHERE id = :id AND userId = :userId";
            $stmt = $db->prepare($query);
            $stmt->bindParam(':id', $_GET['id']);
            $stmt->bindParam(':userId', $userId);
            
            if ($stmt->execute()) {
                sendResponse(200, null, 'Account deleted successfully');
            } else {
                sendError(500, 'Failed to delete account');
            }
        } catch (Exception $e) {
            sendError(500, 'Server error: ' . $e->getMessage());
        }
        break;

    default:
        sendError(405, 'Method not allowed');
}
?>
