<?php
require_once '../../config/cors.php';
require_once '../../config/jwt.php';
require_once '../../models/User.php';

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

$user = new User();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    try {
        $profile = $user->getUserById($user_data['user_id']);
        
        if ($profile) {
            http_response_code(200);
            echo json_encode([
                'success' => true,
                'data' => $profile
            ]);
        } else {
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'User not found']);
        }
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Server error occurred']);
        error_log("Profile fetch error: " . $e->getMessage());
    }
} elseif ($_SERVER['REQUEST_METHOD'] === 'PUT') {
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!isset($input['name']) || !isset($input['phone_number'])) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Name and phone number are required']);
        exit;
    }

    try {
        $result = $user->updateProfile(
            $user_data['user_id'],
            trim($input['name']),
            trim($input['phone_number'])
        );

        if ($result) {
            http_response_code(200);
            echo json_encode([
                'success' => true,
                'message' => 'Profile updated successfully'
            ]);
        } else {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Failed to update profile']);
        }
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Server error occurred']);
        error_log("Profile update error: " . $e->getMessage());
    }
} else {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
}
?>
