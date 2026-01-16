<?php
require_once __DIR__ . '/../utils/jwt.php';

class AuthMiddleware {
    public static function authenticate() {
        $headers = getallheaders();
        
        if (!isset($headers['Authorization'])) {
            sendError(401, 'No token provided');
        }

        $authHeader = $headers['Authorization'];
        $token = str_replace('Bearer ', '', $authHeader);

        try {
            $decoded = JWT::decode($token);
            return $decoded;
        } catch (Exception $e) {
            sendError(401, 'Invalid or expired token');
        }
    }

    public static function getUserId() {
        $user = self::authenticate();
        return $user->userId;
    }
}
?>
