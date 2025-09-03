<?php
require_once '../../config/cors.php';
require_once '../../config/jwt.php';
require_once '../../models/Transporter.php';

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

try {
    $transporter = new Transporter();
    $dashboard = $transporter->getDashboard($user_data['user_id']);

    http_response_code(200);
    echo json_encode([
        'success' => true,
        'data' => $dashboard
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Server error occurred']);
    error_log("Dashboard error: " . $e->getMessage());
}
?>
