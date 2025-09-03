<?php
require_once '../../config/cors.php';
require_once '../../models/Vehicle.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

$vehicle_id = $_GET['id'] ?? null;

if (!$vehicle_id) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Vehicle ID is required']);
    exit;
}

try {
    $vehicle = new Vehicle();
    $vehicle_details = $vehicle->getVehicleById($vehicle_id);

    if ($vehicle_details) {
        http_response_code(200);
        echo json_encode([
            'success' => true,
            'data' => $vehicle_details
        ]);
    } else {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'Vehicle not found']);
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Server error occurred']);
    error_log("Vehicle details error: " . $e->getMessage());
}
?>
