<?php
// backend/crud/Transactions.php
require_once __DIR__ . '/../config/database.php';

class Transactions {
    private $pdo;
    public function __construct() { $this->pdo = getPDO(); }

    public function create($userId, $type, $amount, $categoryId = null, $accountId = null, $description = '', $date = null, $currency = 'USD', $paymentMethod = 'cash', $tags = null, $notes = null, $recurringTransactionId = null) {
        $sql = "INSERT INTO transactions (user_id, type, amount, category_id, account_id, description, date, currency, payment_method, tags, notes, recurring_transaction_id, created_at, updated_at) VALUES (:user_id, :type, :amount, :category_id, :account_id, :description, :date, :currency, :payment_method, :tags, :notes, :recurring_transaction_id, NOW(), NOW())";
        $stmt = $this->pdo->prepare($sql);
        $tags_json = $tags !== null ? json_encode($tags) : null;
        $date_val = $date ?: date('Y-m-d');
        $stmt->execute([
            ':user_id'=>$userId, ':type'=>$type, ':amount'=>$amount, ':category_id'=>$categoryId,
            ':account_id'=>$accountId, ':description'=>$description, ':date'=>$date_val, ':currency'=>$currency,
            ':payment_method'=>$paymentMethod, ':tags'=>$tags_json, ':notes'=>$notes, ':recurring_transaction_id'=>$recurringTransactionId
        ]);
        return $this->pdo->lastInsertId();
    }

    public function getById($id) {
        $sql = "SELECT * FROM transactions WHERE id = :id";
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute([':id'=>$id]);
        $row = $stmt->fetch();
        if ($row && isset($row['tags']) && $row['tags'] !== null) $row['tags'] = json_decode($row['tags'], true);
        return $row;
    }

    public function getAllByUser($userId, $limit = 100, $offset = 0) {
        $sql = "SELECT * FROM transactions WHERE user_id = :user_id ORDER BY date DESC LIMIT :limit OFFSET :offset";
        $stmt = $this->pdo->prepare($sql);
        $stmt->bindValue(':user_id', $userId, PDO::PARAM_INT);
        $stmt->bindValue(':limit', (int)$limit, PDO::PARAM_INT);
        $stmt->bindValue(':offset', (int)$offset, PDO::PARAM_INT);
        $stmt->execute();
        $rows = $stmt->fetchAll();
        foreach ($rows as &$r) if (isset($r['tags']) && $r['tags'] !== null) $r['tags'] = json_decode($r['tags'], true);
        return $rows;
    }

    public function update($id, $fields = []) {
        $allowed = ['type','amount','category_id','account_id','description','date','currency','payment_method','tags','notes'];
        $set = []; $params = [':id'=>$id];
        foreach ($fields as $k => $v) { if (!in_array($k,$allowed)) continue; if ($k==='tags') $v = json_encode($v); $set[] = "{$k} = :{$k}"; $params[":{$k}"] = $v; }
        if (empty($set)) return false;
        $sql = "UPDATE transactions SET " . implode(', ', $set) . ", updated_at = NOW() WHERE id = :id";
        $stmt = $this->pdo->prepare($sql);
        return $stmt->execute($params);
    }

    public function delete($id) {
        $sql = "DELETE FROM transactions WHERE id = :id";
        $stmt = $this->pdo->prepare($sql);
        return $stmt->execute([':id'=>$id]);
    }
}
