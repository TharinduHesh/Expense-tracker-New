<?php
// backend/crud/Accounts.php
require_once __DIR__ . '/../config/database.php';

class Accounts {
    private $pdo;
    public function __construct() { $this->pdo = getPDO(); }

    public function create($name, $type, $accountType = 'asset', $balance = 0.0, $currency = 'USD', $icon = '', $color = '#10b981', $isActive = true, $isDefault = false, $userId = null) {
        $sql = "INSERT INTO accounts (name, type, accountType, balance, currency, icon, color, isActive, isDefault, userId, createdAt, updatedAt) VALUES (:name, :type, :accountType, :balance, :currency, :icon, :color, :isActive, :isDefault, :userId, NOW(), NOW())";
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute([':name'=>$name, ':type'=>$type, ':accountType'=>$accountType, ':balance'=>$balance, ':currency'=>$currency, ':icon'=>$icon, ':color'=>$color, ':isActive'=>$isActive, ':isDefault'=>$isDefault, ':userId'=>$userId]);
        return $this->pdo->lastInsertId();
    }

    public function getById($id) {
        $sql = "SELECT * FROM accounts WHERE id = :id";
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute([':id'=>$id]);
        return $stmt->fetch();
    }

    public function getAllByUser($userId) {
        $sql = "SELECT * FROM accounts WHERE userId = :userId ORDER BY name ASC";
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute([':userId'=>$userId]);
        return $stmt->fetchAll();
    }

    public function update($id, $fields = []) {
        $allowed = ['name','type','accountType','balance','currency','icon','color','isActive','isDefault'];
        $set = []; $params = [':id'=>$id];
        foreach ($fields as $k=>$v) { if (!in_array($k,$allowed)) continue; $set[] = "{$k} = :{$k}"; $params[":{$k}"]=$v; }
        if (empty($set)) return false;
        $sql = "UPDATE accounts SET " . implode(', ', $set) . ", updatedAt = NOW() WHERE id = :id";
        $stmt = $this->pdo->prepare($sql);
        return $stmt->execute($params);
    }

    public function delete($id) {
        $sql = "DELETE FROM accounts WHERE id = :id";
        $stmt = $this->pdo->prepare($sql);
        return $stmt->execute([':id'=>$id]);
    }
}
