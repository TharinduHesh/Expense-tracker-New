<?php
// backend/crud/Budgets.php
require_once __DIR__ . '/../config/database.php';

class Budgets {
    private $pdo;
    public function __construct() { $this->pdo = getPDO(); }

    public function create($userId, $categoryId, $amount, $period = 'monthly', $startDate = null, $endDate = null, $alertThreshold = 80, $isActive = true) {
        $start = $startDate ?: date('Y-m-01');
        $end = $endDate ?: date('Y-m-t');
        $sql = "INSERT INTO budgets (user_id, category_id, amount, period, start_date, end_date, alert_threshold, alert_sent, is_active, created_at) VALUES (:user_id, :category_id, :amount, :period, :start_date, :end_date, :alert_threshold, 0, :is_active, NOW())";
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute([':user_id'=>$userId, ':category_id'=>$categoryId, ':amount'=>$amount, ':period'=>$period, ':start_date'=>$start, ':end_date'=>$end, ':alert_threshold'=>$alertThreshold, ':is_active'=>$isActive]);
        return $this->pdo->lastInsertId();
    }

    public function getById($id) {
        $sql = "SELECT * FROM budgets WHERE id = :id";
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute([':id'=>$id]);
        return $stmt->fetch();
    }

    public function getAllByUser($userId) {
        $sql = "SELECT * FROM budgets WHERE user_id = :user_id ORDER BY start_date DESC";
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute([':user_id'=>$userId]);
        return $stmt->fetchAll();
    }

    public function update($id, $fields = []) {
        $allowed = ['amount','period','start_date','end_date','alert_threshold','alert_sent','is_active'];
        $set = []; $params = [':id'=>$id];
        foreach ($fields as $k=>$v) { if (!in_array($k,$allowed)) continue; $set[] = "{$k} = :{$k}"; $params[":{$k}"]=$v; }
        if (empty($set)) return false;
        $sql = "UPDATE budgets SET " . implode(', ', $set) . " WHERE id = :id";
        $stmt = $this->pdo->prepare($sql);
        return $stmt->execute($params);
    }

    public function delete($id) {
        $sql = "DELETE FROM budgets WHERE id = :id";
        $stmt = $this->pdo->prepare($sql);
        return $stmt->execute([':id'=>$id]);
    }
}
