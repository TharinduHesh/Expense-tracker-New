<?php
// backend/crud/RecurringTransactions.php
require_once __DIR__ . '/../config/database.php';

class RecurringTransactions {
    private $pdo;
    public function __construct() { $this->pdo = getPDO(); }

    public function create($userId, $type, $amount, $categoryId, $description = '', $frequency = 'monthly', $startDate = null, $endDate = null, $nextDueDate = null, $dayOfMonth = null, $dayOfWeek = null, $isActive = true) {
        $start = $startDate ?: date('Y-m-d');
        $next = $nextDueDate ?: $start;
        $sql = "INSERT INTO recurring_transactions (user_id, type, amount, category_id, description, frequency, start_date, end_date, next_due_date, day_of_month, day_of_week, is_active, created_at) VALUES (:user_id, :type, :amount, :category_id, :description, :frequency, :start_date, :end_date, :next_due_date, :day_of_month, :day_of_week, :is_active, NOW())";
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute([':user_id'=>$userId, ':type'=>$type, ':amount'=>$amount, ':category_id'=>$categoryId, ':description'=>$description, ':frequency'=>$frequency, ':start_date'=>$start, ':end_date'=>$endDate, ':next_due_date'=>$next, ':day_of_month'=>$dayOfMonth, ':day_of_week'=>$dayOfWeek, ':is_active'=>$isActive]);
        return $this->pdo->lastInsertId();
    }

    public function getDue($date = null) {
        $d = $date ?: date('Y-m-d');
        $sql = "SELECT * FROM recurring_transactions WHERE is_active = 1 AND next_due_date <= :date";
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute([':date'=>$d]);
        return $stmt->fetchAll();
    }

    public function getById($id) {
        $sql = "SELECT * FROM recurring_transactions WHERE id = :id";
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute([':id'=>$id]);
        return $stmt->fetch();
    }

    public function update($id, $fields = []) {
        $allowed = ['amount','frequency','start_date','end_date','next_due_date','day_of_month','day_of_week','is_active'];
        $set = []; $params = [':id'=>$id];
        foreach ($fields as $k=>$v) { if (!in_array($k,$allowed)) continue; $set[] = "{$k} = :{$k}"; $params[":{$k}"]=$v; }
        if (empty($set)) return false;
        $sql = "UPDATE recurring_transactions SET " . implode(', ', $set) . " WHERE id = :id";
        $stmt = $this->pdo->prepare($sql);
        return $stmt->execute($params);
    }

    public function delete($id) {
        $sql = "DELETE FROM recurring_transactions WHERE id = :id";
        $stmt = $this->pdo->prepare($sql);
        return $stmt->execute([':id'=>$id]);
    }
}
