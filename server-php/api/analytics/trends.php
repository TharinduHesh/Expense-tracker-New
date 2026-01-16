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
    $groupBy = $_GET['groupBy'] ?? 'day'; // day, week, month

    $dateFormat = match($groupBy) {
        'week' => '%Y-%u',
        'month' => '%Y-%m',
        default => '%Y-%m-%d'
    };

    // Get income/expense trends
    $trendsQuery = "SELECT 
                    DATE_FORMAT(date, :dateFormat) as period,
                    type,
                    SUM(amount) as total
                    FROM transactions 
                    WHERE userId = :userId 
                    AND date >= :startDate 
                    AND date <= :endDate
                    AND type IN ('income', 'expense')
                    GROUP BY period, type
                    ORDER BY period ASC";
    
    $stmt = $db->prepare($trendsQuery);
    $stmt->bindParam(':dateFormat', $dateFormat);
    $stmt->bindParam(':userId', $userId);
    $stmt->bindParam(':startDate', $startDate);
    $stmt->bindParam(':endDate', $endDate);
    $stmt->execute();
    $trends = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Format trends data
    $formattedTrends = [];
    foreach ($trends as $trend) {
        $period = $trend['period'];
        if (!isset($formattedTrends[$period])) {
            $formattedTrends[$period] = [
                'period' => $period,
                'income' => 0,
                'expense' => 0
            ];
        }
        $formattedTrends[$period][$trend['type']] = floatval($trend['total']);
    }

    sendResponse(200, array_values($formattedTrends));
} catch (Exception $e) {
    sendError(500, 'Server error: ' . $e->getMessage());
}
?>
