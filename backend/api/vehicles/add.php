<?php
require_once '../../config/cors.php';
require_once '../../config/jwt.php';
require_once '../../models/Vehicle.php';
require_once '../../models/User.php';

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
if (!$user_data || $user_data['user_type'] !== 'transporter') {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Invalid token or not a transporter']);
    exit;
}

// Check if user is fully verified
$user = new User();
$user_profile = $user->getUserById($user_data['user_id']);

if ($user_profile['verification_status'] !== 'fully_verified') {
    http_response_code(403);
    echo json_encode(['success' => false, 'message' => 'Full verification required to add vehicles']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);

$required_fields = ['vehicle_type', 'model', 'description', 'rental_rate'];
foreach ($required_fields as $field) {
    if (!isset($input[$field]) || empty(trim($input[$field]))) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => "Field '$field' is required"]);
        exit;
    }
}

if (!is_numeric($input['rental_rate']) || $input['rental_rate'] <= 0) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Rental rate must be a positive number']);
    exit;
}

try {
    $vehicle = new Vehicle();
    $result = $vehicle->addVehicle(
        $user_data['user_id'],
        trim($input['vehicle_type']),
        trim($input['model']),
        trim($input['description']),
        $input['rental_rate'],
        $input['image_url'] ?? null
    );

    if ($result) {
        http_response_code(201);
        echo json_encode(['success' => true, 'message' => 'Vehicle added successfully']);
    } else {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Failed to add vehicle']);
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Server error occurred']);
    error_log("Add vehicle error: " . $e->getMessage());
}
?>
