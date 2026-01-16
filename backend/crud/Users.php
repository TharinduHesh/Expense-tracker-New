<?php
// backend/crud/Users.php
require_once __DIR__ . '/../config/database.php';

class Users {
    private $pdo;

    public function __construct() {
        $this->pdo = getPDO();
    }

    public function create($name, $email, $password, $currency = 'USD', $theme = 'system') {
        $sql = "INSERT INTO users (name, email, password, currency, theme, createdAt, updatedAt) VALUES (:name, :email, :password, :currency, :theme, NOW(), NOW())";
        $stmt = $this->pdo->prepare($sql);
        // Password should be hashed by caller or use password_hash here
        $hashed = password_hash($password, PASSWORD_BCRYPT);
        $stmt->execute([':name'=>$name, ':email'=>$email, ':password'=>$hashed, ':currency'=>$currency, ':theme'=>$theme]);
        return $this->pdo->lastInsertId();
    }

    public function getById($id) {
        $sql = "SELECT id, name, email, role, currency, theme, emailNotifications, budgetAlerts, monthlyBudget, lastLogin, createdAt, updatedAt FROM users WHERE id = :id";
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute([':id'=>$id]);
        return $stmt->fetch();
    }

    public function getByEmail($email) {
        $sql = "SELECT * FROM users WHERE email = :email";
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute([':email'=>$email]);
        return $stmt->fetch();
    }

    public function getAll($limit = 100, $offset = 0) {
        $sql = "SELECT id, name, email, role FROM users ORDER BY createdAt DESC LIMIT :limit OFFSET :offset";
        $stmt = $this->pdo->prepare($sql);
        $stmt->bindValue(':limit', (int)$limit, PDO::PARAM_INT);
        $stmt->bindValue(':offset', (int)$offset, PDO::PARAM_INT);
        $stmt->execute();
        return $stmt->fetchAll();
    }

    public function update($id, $fields = []) {
        $allowed = ['name','email','password','currency','theme','emailNotifications','budgetAlerts','monthlyBudget','lastLogin'];
        $set = [];
        $params = [':id'=>$id];
        foreach ($fields as $k => $v) {
            if (!in_array($k, $allowed)) continue;
            if ($k === 'password') {
                $v = password_hash($v, PASSWORD_BCRYPT);
            }
            $set[] = "{$k} = :{$k}";
            $params[":{$k}"] = $v;
        }
        if (empty($set)) return false;
        $sql = "UPDATE users SET " . implode(', ', $set) . ", updatedAt = NOW() WHERE id = :id";
        $stmt = $this->pdo->prepare($sql);
        return $stmt->execute($params);
    }

    public function delete($id) {
        $sql = "DELETE FROM users WHERE id = :id";
        $stmt = $this->pdo->prepare($sql);
        return $stmt->execute([':id'=>$id]);
    }
}
