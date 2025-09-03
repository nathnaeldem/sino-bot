<?php
require_once '../../../config/cors.php';
require_once '../../../config/jwt.php';
require_once '../../../models/Order.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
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
if (!$user_data) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Invalid or expired token']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);

$required_fields = ['material_id', 'quantity', 'destination_lat', 'destination_lon', 'destination_address'];
foreach ($required_fields as $field) {
    if (!isset($input[$field]) || empty(trim($input[$field]))) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => "Field '$field' is required"]);
        exit;
    }
}

if (!is_numeric($input['quantity']) || $input['quantity'] <= 0) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Quantity must be a positive number']);
    exit;
}

if (!is_numeric($input['destination_lat']) || !is_numeric($input['destination_lon'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid coordinates']);
    exit;
}

try {
    $order = new Order();
    $order_id = $order->createMaterialOrder(
        $user_data['user_id'],
        $input['material_id'],
        $input['quantity'],
        $input['destination_lat'],
        $input['destination_lon'],
        trim($input['destination_address']),
        $input['notes'] ?? null
    );

    if ($order_id) {
        http_response_code(201);
        echo json_encode([
            'success' => true, 
            'message' => 'Material order created successfully',
            'order_id' => $order_id
        ]);
    } else {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Failed to create order']);
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Server error occurred']);
    error_log("Create material order error: " . $e->getMessage());
}
?>
