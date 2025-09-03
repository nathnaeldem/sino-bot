<?php
require_once '../../../config/cors.php';
require_once '../../../config/jwt.php';
require_once '../../../models/Transaction.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

// For now, we'll use a simple admin check - in production, implement proper admin authentication
$admin_key = $_GET['admin_key'] ?? null;
if ($admin_key !== 'sinobot_admin_2024') {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Admin access required']);
    exit;
}

try {
    $transaction = new Transaction();
    $pending_transactions = $transaction->getPendingVerifications();

    http_response_code(200);
    echo json_encode([
        'success' => true,
        'data' => $pending_transactions
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Server error occurred']);
    error_log("Admin pending transactions error: " . $e->getMessage());
}
?>
