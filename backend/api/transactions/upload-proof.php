<?php
require_once '../../config/cors.php';
require_once '../../config/jwt.php';
require_once '../../models/Transaction.php';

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

$transaction_id = $_POST['transaction_id'] ?? null;
$payment_method = $_POST['payment_method'] ?? null;
$transaction_reference = $_POST['transaction_reference'] ?? null;

if (!$transaction_id) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Transaction ID is required']);
    exit;
}

// Handle file upload
if (!isset($_FILES['proof_image']) || $_FILES['proof_image']['error'] !== UPLOAD_ERR_OK) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Payment proof image is required']);
    exit;
}

$file = $_FILES['proof_image'];
$allowed_types = ['image/jpeg', 'image/png', 'image/jpg'];
$max_size = 5 * 1024 * 1024; // 5MB

if (!in_array($file['type'], $allowed_types)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Only JPEG and PNG images are allowed']);
    exit;
}

if ($file['size'] > $max_size) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'File size must be less than 5MB']);
    exit;
}

try {
    // Create uploads directory if it doesn't exist
    $upload_dir = __DIR__ . '/../../uploads/payment_proofs/';
    if (!is_dir($upload_dir)) {
        mkdir($upload_dir, 0755, true);
    }

    // Generate unique filename
    $file_extension = pathinfo($file['name'], PATHINFO_EXTENSION);
    $filename = 'payment_' . $transaction_id . '_' . time() . '.' . $file_extension;
    $file_path = $upload_dir . $filename;

    if (move_uploaded_file($file['tmp_name'], $file_path)) {
        $transaction = new Transaction();
        $result = $transaction->uploadPaymentProof(
            $transaction_id,
            $user_data['user_id'],
            'uploads/payment_proofs/' . $filename,
            $payment_method,
            $transaction_reference
        );

        if ($result) {
            http_response_code(200);
            echo json_encode(['success' => true, 'message' => 'Payment proof uploaded successfully']);
        } else {
            // Delete uploaded file if database update fails
            unlink($file_path);
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Failed to update transaction or unauthorized']);
        }
    } else {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Failed to upload file']);
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Server error occurred']);
    error_log("Upload payment proof error: " . $e->getMessage());
}
?>
