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
        // Get all categories or single category
        if (isset($_GET['id'])) {
            $query = "SELECT * FROM categories WHERE id = :id AND userId = :userId";
            $stmt = $db->prepare($query);
            $stmt->bindParam(':id', $_GET['id']);
            $stmt->bindParam(':userId', $userId);
            $stmt->execute();
            
            if ($stmt->rowCount() > 0) {
                sendResponse(200, $stmt->fetch(PDO::FETCH_ASSOC));
            } else {
                sendError(404, 'Category not found');
            }
        } else {
            $query = "SELECT * FROM categories WHERE userId = :userId";
            
            if (isset($_GET['type'])) {
                $query .= " AND type = :type";
            }
            
            $query .= " ORDER BY name ASC";
            
            $stmt = $db->prepare($query);
            $stmt->bindParam(':userId', $userId);
            
            if (isset($_GET['type'])) {
                $stmt->bindParam(':type', $_GET['type']);
            }
            
            $stmt->execute();
            sendResponse(200, $stmt->fetchAll(PDO::FETCH_ASSOC));
        }
        break;

    case 'POST':
        // Create new category
        $data = json_decode(file_get_contents("php://input"));
        
        if (empty($data->name) || empty($data->type)) {
            sendError(400, 'Name and type are required');
        }
        
        try {
            $query = "INSERT INTO categories (name, type, color, icon, userId, isDefault)
                      VALUES (:name, :type, :color, :icon, :userId, :isDefault)";
            
            $stmt = $db->prepare($query);
            $stmt->bindParam(':name', $data->name);
            $stmt->bindParam(':type', $data->type);
            $color = $data->color ?? '#3b82f6';
            $stmt->bindParam(':color', $color);
            $icon = $data->icon ?? 'FiDollarSign';
            $stmt->bindParam(':icon', $icon);
            $stmt->bindParam(':userId', $userId);
            $isDefault = $data->isDefault ?? false;
            $stmt->bindParam(':isDefault', $isDefault, PDO::PARAM_BOOL);
            
            if ($stmt->execute()) {
                $categoryId = $db->lastInsertId();
                sendResponse(201, ['id' => $categoryId], 'Category created successfully');
            } else {
                sendError(500, 'Failed to create category');
            }
        } catch (Exception $e) {
            sendError(500, 'Server error: ' . $e->getMessage());
        }
        break;

    case 'PUT':
        // Update category
        if (!isset($_GET['id'])) {
            sendError(400, 'Category ID is required');
        }
        
        $data = json_decode(file_get_contents("php://input"));
        
        try {
            $query = "UPDATE categories SET 
                      name = :name, type = :type, color = :color, icon = :icon
                      WHERE id = :id AND userId = :userId";
            
            $stmt = $db->prepare($query);
            $stmt->bindParam(':name', $data->name);
            $stmt->bindParam(':type', $data->type);
            $stmt->bindParam(':color', $data->color);
            $stmt->bindParam(':icon', $data->icon);
            $stmt->bindParam(':id', $_GET['id']);
            $stmt->bindParam(':userId', $userId);
            
            if ($stmt->execute()) {
                sendResponse(200, null, 'Category updated successfully');
            } else {
                sendError(500, 'Failed to update category');
            }
        } catch (Exception $e) {
            sendError(500, 'Server error: ' . $e->getMessage());
        }
        break;

    case 'DELETE':
        // Delete category
        if (!isset($_GET['id'])) {
            sendError(400, 'Category ID is required');
        }
        
        try {
            $query = "DELETE FROM categories WHERE id = :id AND userId = :userId";
            $stmt = $db->prepare($query);
            $stmt->bindParam(':id', $_GET['id']);
            $stmt->bindParam(':userId', $userId);
            
            if ($stmt->execute()) {
                sendResponse(200, null, 'Category deleted successfully');
            } else {
                sendError(500, 'Failed to delete category');
            }
        } catch (Exception $e) {
            sendError(500, 'Server error: ' . $e->getMessage());
        }
        break;

    default:
        sendError(405, 'Method not allowed');
}
?>
