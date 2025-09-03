<?php
require_once '../../config/cors.php';
require_once '../../models/Material.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

$material_id = $_GET['material_id'] ?? null;

if (!$material_id) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Material ID is required']);
    exit;
}

$lat = $_GET['lat'] ?? null;
$lon = $_GET['lon'] ?? null;
$radius = $_GET['radius'] ?? 50;

try {
    $material = new Material();
    $transporters = $material->getTransportersByMaterial($material_id, $lat, $lon, $radius);

    http_response_code(200);
    echo json_encode([
        'success' => true,
        'data' => $transporters
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Server error occurred']);
    error_log("Transporters by material error: " . $e->getMessage());
}
?>
