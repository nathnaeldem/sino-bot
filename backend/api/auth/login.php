<?php
require_once '../../config/cors.php';
require_once '../../config/jwt.php';
require_once '../../models/User.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);

if (!isset($input['email']) || !isset($input['password'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Email and password are required']);
    exit;
}

try {
    $user = new User();
    $result = $user->login($input['email'], $input['password']);

    if ($result['success']) {
        $jwt_handler = new JWTHandler();
        $token = $jwt_handler->generateToken(
            $result['user']['id'],
            $result['user']['user_type'],
            $result['user']['email']
        );

        http_response_code(200);
        echo json_encode([
            'success' => true,
            'message' => 'Login successful',
            'data' => [
                'token' => $token,
                'user' => $result['user']
            ]
        ]);
    } else {
        http_response_code(401);
        echo json_encode($result);
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Server error occurred']);
    error_log("Login error: " . $e->getMessage());
}
?>
