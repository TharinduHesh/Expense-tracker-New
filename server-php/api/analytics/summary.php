<?php
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../config/config.php';
require_once __DIR__ . '/../../middleware/auth.php';

$userId = AuthMiddleware::getUserId();
$database = new Database();
$db = $database->getConnection();

try {
    $startDate = $_GET['startDate'] ?? date('Y-m-01');
    $endDate = $_GET['endDate'] ?? date('Y-m-t');

    // Get total income
    $incomeQuery = "SELECT COALESCE(SUM(amount), 0) as total 
                    FROM transactions 
                    WHERE userId = :userId AND type = 'income' 
                    AND date >= :startDate AND date <= :endDate";
    $stmt = $db->prepare($incomeQuery);
    $stmt->bindParam(':userId', $userId);
    $stmt->bindParam(':startDate', $startDate);
    $stmt->bindParam(':endDate', $endDate);
    $stmt->execute();
    $income = $stmt->fetch(PDO::FETCH_ASSOC)['total'];

    // Get total expense
    $expenseQuery = "SELECT COALESCE(SUM(amount), 0) as total 
                     FROM transactions 
                     WHERE userId = :userId AND type = 'expense' 
                     AND date >= :startDate AND date <= :endDate";
    $stmt = $db->prepare($expenseQuery);
    $stmt->bindParam(':userId', $userId);
    $stmt->bindParam(':startDate', $startDate);
    $stmt->bindParam(':endDate', $endDate);
    $stmt->execute();
    $expense = $stmt->fetch(PDO::FETCH_ASSOC)['total'];

    // Get category breakdown
    $categoryQuery = "SELECT c.name, c.color, c.icon, 
                      COALESCE(SUM(t.amount), 0) as total,
                      COUNT(t.id) as count
                      FROM categories c
                      LEFT JOIN transactions t ON c.id = t.categoryId 
                      AND t.date >= :startDate AND t.date <= :endDate
                      WHERE c.userId = :userId AND c.type = 'expense'
                      GROUP BY c.id
                      ORDER BY total DESC";
    $stmt = $db->prepare($categoryQuery);
    $stmt->bindParam(':userId', $userId);
    $stmt->bindParam(':startDate', $startDate);
    $stmt->bindParam(':endDate', $endDate);
    $stmt->execute();
    $categoryBreakdown = $stmt->fetchAll(PDO::FETCH_ASSOC);

    sendResponse(200, [
        'income' => floatval($income),
        'expense' => floatval($expense),
        'balance' => floatval($income - $expense),
        'savings' => floatval($income - $expense),
        'savingsRate' => $income > 0 ? round((($income - $expense) / $income) * 100, 2) : 0,
        'categoryBreakdown' => $categoryBreakdown
    ]);
} catch (Exception $e) {
    sendError(500, 'Server error: ' . $e->getMessage());
}
?>
