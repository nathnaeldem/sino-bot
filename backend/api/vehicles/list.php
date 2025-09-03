<?php
require_once '../../config/cors.php';
require_once '../../models/Vehicle.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

$vehicle_type = $_GET['vehicle_type'] ?? null;
$max_rate = $_GET['max_rate'] ?? null;
$lat = $_GET['lat'] ?? null;
$lon = $_GET['lon'] ?? null;
$radius = $_GET['radius'] ?? 50;

try {
    $vehicle = new Vehicle();
    $vehicles = $vehicle->getAllAvailableVehicles($vehicle_type, $max_rate, $lat, $lon, $radius);

    http_response_code(200);
    echo json_encode([
        'success' => true,
        'data' => $vehicles
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Server error occurred']);
    error_log("Vehicles list error: " . $e->getMessage());
}
?>
