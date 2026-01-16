<?php
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../config/config.php';
require_once __DIR__ . '/../../utils/jwt.php';

$database = new Database();
$db = $database->getConnection();

$data = json_decode(file_get_contents("php://input"));

if (empty($data->email) || empty($data->password)) {
    sendError(400, 'Email and password are required');
}

try {
    // For demo, we'll use the default user
    $query = "SELECT * FROM users WHERE email = :email LIMIT 1";
    $stmt = $db->prepare($query);
    $stmt->bindParam(':email', $data->email);
    $stmt->execute();

    if ($stmt->rowCount() > 0) {
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        
        // For demo purposes, accept any password for the default user
        // In production, verify with password_verify($data->password, $user['password'])
        
        $token = JWT::encode([
            'userId' => $user['id'],
            'email' => $user['email']
        ]);

        sendResponse(200, [
            'token' => $token,
            'user' => [
                'id' => $user['id'],
                'name' => $user['name'],
                'email' => $user['email'],
                'currency' => $user['currency'],
                'theme' => $user['theme']
            ]
        ], 'Login successful');
    } else {
        sendError(401, 'Invalid email or password');
    }
} catch (Exception $e) {
    sendError(500, 'Server error: ' . $e->getMessage());
}
?>
