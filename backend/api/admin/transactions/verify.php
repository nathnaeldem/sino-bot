<?php
require_once '../../../config/cors.php';
require_once '../../../config/jwt.php';
require_once '../../../models/Transaction.php';

if ($_SERVER['REQUEST_METHOD'] !== 'PUT') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

// For now, we'll use a simple admin check - in production, implement proper admin authentication
$input = json_decode(file_get_contents('php://input'), true);
$admin_key = $input['admin_key'] ?? null;

if ($admin_key !== 'sinobot_admin_2024') {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Admin access required']);
    exit;
}

if (!isset($input['transaction_id']) || !isset($input['status'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Transaction ID and status are required']);
    exit;
}

if (!in_array($input['status'], ['paid', 'rejected'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Status must be either "paid" or "rejected"']);
    exit;
}

try {
    $transaction = new Transaction();
    $result = $transaction->verifyPayment(
        $input['transaction_id'],
        1, // Default admin ID - in production, get from admin authentication
        $input['status'],
        $input['admin_notes'] ?? null
    );

    if ($result) {
        http_response_code(200);
        echo json_encode(['success' => true, 'message' => 'Transaction verification updated successfully']);
    } else {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Failed to update transaction verification']);
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Server error occurred']);
    error_log("Admin verify transaction error: " . $e->getMessage());
}
?>
