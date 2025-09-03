<?php
require_once '../../../config/cors.php';
require_once '../../../config/jwt.php';
require_once '../../../models/Order.php';
require_once '../../../models/Transporter.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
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

$lat = $_GET['lat'] ?? null;
$lon = $_GET['lon'] ?? null;
$radius = $_GET['radius'] ?? 50;

try {
    // Get transporter's materials
    $transporter = new Transporter();
    $profile = $transporter->getProfile($user_data['user_id']);
    
    $material_ids = null;
    if ($profile && $profile['materials_offered']) {
        $material_ids = $profile['materials_offered'];
    }

    $order = new Order();
    $orders = $order->getPendingMaterialOrders($material_ids, $lat, $lon, $radius);

    http_response_code(200);
    echo json_encode([
        'success' => true,
        'data' => $orders
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Server error occurred']);
    error_log("Pending material orders error: " . $e->getMessage());
}
?>
