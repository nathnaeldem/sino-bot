<?php
require_once '../../config/cors.php';
require_once '../../models/Material.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

try {
    $material = new Material();
    $materials = $material->getAllMaterials();

    http_response_code(200);
    echo json_encode([
        'success' => true,
        'data' => $materials
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Server error occurred']);
    error_log("Materials list error: " . $e->getMessage());
}
?>
