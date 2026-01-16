<?php
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../config/config.php';
require_once __DIR__ . '/../../utils/jwt.php';

$database = new Database();
$db = $database->getConnection();

$data = json_decode(file_get_contents("php://input"));

if (empty($data->name) || empty($data->email) || empty($data->password)) {
    sendError(400, 'Name, email, and password are required');
}

try {
    // Check if user exists
    $checkQuery = "SELECT id FROM users WHERE email = :email";
    $checkStmt = $db->prepare($checkQuery);
    $checkStmt->bindParam(':email', $data->email);
    $checkStmt->execute();

    if ($checkStmt->rowCount() > 0) {
        sendError(400, 'User already exists');
    }

    // Create new user
    $userId = bin2hex(random_bytes(12));
    $hashedPassword = password_hash($data->password, PASSWORD_DEFAULT);

    $query = "INSERT INTO users (id, name, email, currency, theme) 
              VALUES (:id, :name, :email, 'USD', 'system')";
    
    $stmt = $db->prepare($query);
    $stmt->bindParam(':id', $userId);
    $stmt->bindParam(':name', $data->name);
    $stmt->bindParam(':email', $data->email);
    
    if ($stmt->execute()) {
        $token = JWT::encode([
            'userId' => $userId,
            'email' => $data->email
        ]);

        sendResponse(201, [
            'token' => $token,
            'user' => [
                'id' => $userId,
                'name' => $data->name,
                'email' => $data->email,
                'currency' => 'USD',
                'theme' => 'system'
            ]
        ], 'User registered successfully');
    } else {
        sendError(500, 'Failed to create user');
    }
} catch (Exception $e) {
    sendError(500, 'Server error: ' . $e->getMessage());
}
?>
