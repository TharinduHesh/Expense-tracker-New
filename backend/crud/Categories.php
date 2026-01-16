<?php
// backend/crud/Categories.php
require_once __DIR__ . '/../config/database.php';

class Categories {
    private $pdo;
    public function __construct() { $this->pdo = getPDO(); }

    public function create($name, $type, $userId = null, $icon = '', $color = '#3b82f6', $parentCategoryId = null, $isDefault = false) {
        $sql = "INSERT INTO categories (user_id, name, type, icon, color, parent_category_id, is_default, created_at) VALUES (:user_id, :name, :type, :icon, :color, :parent, :is_default, NOW())";
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute([':user_id'=>$userId, ':name'=>$name, ':type'=>$type, ':icon'=>$icon, ':color'=>$color, ':parent'=>$parentCategoryId, ':is_default'=>$isDefault]);
        return $this->pdo->lastInsertId();
    }

    public function getById($id) {
        $sql = "SELECT * FROM categories WHERE id = :id";
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute([':id'=>$id]);
        return $stmt->fetch();
    }

    public function getAllByUser($userId, $type = null) {
        $sql = "SELECT * FROM categories WHERE user_id = :user_id";
        $params = [':user_id'=>$userId];
        if ($type) { $sql .= " AND type = :type"; $params[':type'] = $type; }
        $sql .= " ORDER BY name ASC";
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute($params);
        return $stmt->fetchAll();
    }

    public function update($id, $fields = []) {
        $allowed = ['name','icon','color','parent_category_id','is_default'];
        $set = []; $params = [':id'=>$id];
        foreach ($fields as $k=>$v) { if (!in_array($k,$allowed)) continue; $set[] = "{$k} = :{$k}"; $params[":{$k}"]=$v; }
        if (empty($set)) return false;
        $sql = "UPDATE categories SET " . implode(', ', $set) . " WHERE id = :id";
        $stmt = $this->pdo->prepare($sql);
        return $stmt->execute($params);
    }

    public function delete($id) {
        $sql = "DELETE FROM categories WHERE id = :id";
        $stmt = $this->pdo->prepare($sql);
        return $stmt->execute([':id'=>$id]);
    }
}
