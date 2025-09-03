<?php
require_once '../../config/cors.php';
require_once '../../models/User.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);

// Validate required fields
$required_fields = ['name', 'phone_number', 'email', 'password', 'user_type'];
foreach ($required_fields as $field) {
    if (!isset($input[$field]) || empty(trim($input[$field]))) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => "Field '$field' is required"]);
        exit;
    }
}

// Validate user type
if (!in_array($input['user_type'], ['buyer', 'transporter'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid user type']);
    exit;
}

// Validate email format
if (!filter_var($input['email'], FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid email format']);
    exit;
}

// Validate password strength
if (strlen($input['password']) < 6) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Password must be at least 6 characters long']);
    exit;
}

// Validate phone number format (Ethiopian format)
$phone_pattern = '/^(\+251|0)?[79]\d{8}$/';
if (!preg_match($phone_pattern, $input['phone_number'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid Ethiopian phone number format']);
    exit;
}

try {
    $user = new User();
    $result = $user->register(
        trim($input['name']),
        trim($input['phone_number']),
        trim($input['email']),
        $input['password'],
        $input['user_type']
    );

    if ($result['success']) {
        http_response_code(201);
        echo json_encode($result);
    } else {
        http_response_code(400);
        echo json_encode($result);
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Server error occurred']);
    error_log("Registration error: " . $e->getMessage());
}
?>
