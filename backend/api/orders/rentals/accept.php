<?php
require_once '../../../config/cors.php';
require_once '../../../config/jwt.php';
require_once '../../../models/Order.php';

if ($_SERVER['REQUEST_METHOD'] !== 'PUT') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

$jwt_handler = new JWTHandler();
$token = $jwt_handler->getTokenFromHeaders();

if (!$token) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Authorization token required']);
    exit;
}

$user_data = $jwt_handler->validateToken($token);
if (!$user_data || $user_data['user_type'] !== 'transporter') {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Invalid token or not a transporter']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);

if (!isset($input['order_id'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Order ID is required']);
    exit;
}

try {
    $order = new Order();
    $result = $order->acceptRentalOrder($input['order_id'], $user_data['user_id']);

    if ($result) {
        http_response_code(200);
        echo json_encode(['success' => true, 'message' => 'Rental order accepted successfully']);
    } else {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Failed to accept rental order or unauthorized']);
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Server error occurred']);
    error_log("Accept rental order error: " . $e->getMessage());
}
?>
