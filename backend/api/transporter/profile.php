<?php
require_once '../../config/cors.php';
require_once '../../config/jwt.php';
require_once '../../models/Transporter.php';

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

$transporter = new Transporter();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    try {
        $profile = $transporter->getProfile($user_data['user_id']);
        
        http_response_code(200);
        echo json_encode([
            'success' => true,
            'data' => $profile
        ]);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Server error occurred']);
        error_log("Transporter profile fetch error: " . $e->getMessage());
    }
} elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    
    $required_fields = ['company_name', 'materials_offered', 'truck_plate_number', 'truck_capacity', 'lat', 'lon'];
    foreach ($required_fields as $field) {
        if (!isset($input[$field])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => "Field '$field' is required"]);
            exit;
        }
    }

    try {
        $result = $transporter->createProfile(
            $user_data['user_id'],
            $input['company_name'],
            $input['materials_offered'],
            $input['truck_plate_number'],
            $input['truck_capacity'],
            $input['lat'],
            $input['lon']
        );

        if ($result) {
            http_response_code(201);
            echo json_encode(['success' => true, 'message' => 'Transporter profile created successfully']);
        } else {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Failed to create profile']);
        }
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Server error occurred']);
        error_log("Transporter profile creation error: " . $e->getMessage());
    }
} elseif ($_SERVER['REQUEST_METHOD'] === 'PUT') {
    $input = json_decode(file_get_contents('php://input'), true);
    
    $required_fields = ['company_name', 'materials_offered', 'truck_plate_number', 'truck_capacity', 'lat', 'lon'];
    foreach ($required_fields as $field) {
        if (!isset($input[$field])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => "Field '$field' is required"]);
            exit;
        }
    }

    try {
        $result = $transporter->updateProfile(
            $user_data['user_id'],
            $input['company_name'],
            $input['materials_offered'],
            $input['truck_plate_number'],
            $input['truck_capacity'],
            $input['lat'],
            $input['lon']
        );

        if ($result) {
            http_response_code(200);
            echo json_encode(['success' => true, 'message' => 'Profile updated successfully']);
        } else {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Failed to update profile']);
        }
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Server error occurred']);
        error_log("Transporter profile update error: " . $e->getMessage());
    }
} else {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
}
?>
