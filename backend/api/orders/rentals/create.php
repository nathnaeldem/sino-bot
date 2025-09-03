<?php
require_once '../../../config/cors.php';
require_once '../../../config/jwt.php';
require_once '../../../models/Order.php';
require_once '../../../models/Vehicle.php';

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

$required_fields = ['vehicle_id', 'start_date', 'end_date'];
foreach ($required_fields as $field) {
    if (!isset($input[$field]) || empty(trim($input[$field]))) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => "Field '$field' is required"]);
        exit;
    }
}

// Validate dates
$start_date = DateTime::createFromFormat('Y-m-d', $input['start_date']);
$end_date = DateTime::createFromFormat('Y-m-d', $input['end_date']);

if (!$start_date || !$end_date) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid date format. Use YYYY-MM-DD']);
    exit;
}

if ($start_date >= $end_date) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'End date must be after start date']);
    exit;
}

if ($start_date < new DateTime()) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Start date cannot be in the past']);
    exit;
}

try {
    // Check vehicle availability
    $vehicle = new Vehicle();
    $vehicle_details = $vehicle->getVehicleById($input['vehicle_id']);
    
    if (!$vehicle_details || !$vehicle_details['is_available']) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Vehicle not available']);
        exit;
    }

    $is_available = $vehicle->checkAvailability($input['vehicle_id'], $input['start_date'], $input['end_date']);
    if (!$is_available) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Vehicle not available for selected dates']);
        exit;
    }

    // Calculate total cost
    $days = $start_date->diff($end_date)->days;
    $total_cost = $days * $vehicle_details['rental_rate_etb_per_day'];

    $order = new Order();
    $order_id = $order->createRentalOrder(
        $user_data['user_id'],
        $input['vehicle_id'],
        $input['start_date'],
        $input['end_date'],
        $total_cost,
        $input['pickup_lat'] ?? null,
        $input['pickup_lon'] ?? null,
        $input['pickup_address'] ?? null,
        $input['notes'] ?? null
    );

    if ($order_id) {
        http_response_code(201);
        echo json_encode([
            'success' => true, 
            'message' => 'Rental order created successfully',
            'order_id' => $order_id,
            'total_cost' => $total_cost,
            'days' => $days
        ]);
    } else {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Failed to create rental order']);
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Server error occurred']);
    error_log("Create rental order error: " . $e->getMessage());
}
?>
