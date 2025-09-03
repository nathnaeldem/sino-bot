<?php
require_once '../../config/cors.php';
require_once '../../models/User.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);

if (!isset($input['email']) || !isset($input['otp_code'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Email and OTP code are required']);
    exit;
}

try {
    $user = new User();
    $result = $user->verifyOTP($input['email'], $input['otp_code']);

    if ($result['success']) {
        http_response_code(200);
        echo json_encode($result);
    } else {
        http_response_code(400);
        echo json_encode($result);
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Server error occurred']);
    error_log("OTP verification error: " . $e->getMessage());
}
?>
