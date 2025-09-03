<?php
require_once __DIR__ . '/../config/database.php';

class Transaction {
    private $conn;
    private $table_name = "transactions";

    public function __construct() {
        $database = new Database();
        $this->conn = $database->getConnection();
    }

    public function createTransaction($order_id, $order_type, $amount) {
        $query = "INSERT INTO " . $this->table_name . " 
                  (order_id, order_type, amount, payment_status) 
                  VALUES (?, ?, ?, 'pending_payment')";

        $stmt = $this->conn->prepare($query);
        if ($stmt->execute([$order_id, $order_type, $amount])) {
            return $this->conn->lastInsertId();
        }
        return false;
    }

    public function uploadPaymentProof($transaction_id, $user_id, $proof_image_path, $payment_method = null, $transaction_reference = null) {
        // Verify user owns this transaction
        if (!$this->verifyTransactionOwnership($transaction_id, $user_id)) {
            return false;
        }

        $query = "UPDATE " . $this->table_name . " 
                  SET proof_image_path = ?, payment_method = ?, transaction_reference = ?, 
                      payment_status = 'pending_verification' 
                  WHERE id = ? AND payment_status = 'pending_payment'";

        $stmt = $this->conn->prepare($query);
        return $stmt->execute([$proof_image_path, $payment_method, $transaction_reference, $transaction_id]);
    }

    public function getTransactionsByUser($user_id) {
        $query = "SELECT t.*, 
                         CASE 
                             WHEN t.order_type = 'material' THEN mo.quantity
                             WHEN t.order_type = 'rental' THEN DATEDIFF(ro.end_date, ro.start_date)
                         END as order_details,
                         CASE 
                             WHEN t.order_type = 'material' THEN m.name
                             WHEN t.order_type = 'rental' THEN CONCAT(v.vehicle_type, ' - ', v.model)
                         END as item_name
                  FROM " . $this->table_name . " t
                  LEFT JOIN material_orders mo ON t.order_id = mo.id AND t.order_type = 'material'
                  LEFT JOIN rental_orders ro ON t.order_id = ro.id AND t.order_type = 'rental'
                  LEFT JOIN materials m ON mo.material_id = m.id
                  LEFT JOIN vehicles v ON ro.vehicle_id = v.id
                  WHERE (mo.buyer_id = ? OR ro.buyer_id = ?)
                  ORDER BY t.created_at DESC";

        $stmt = $this->conn->prepare($query);
        $stmt->execute([$user_id, $user_id]);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function getPendingVerifications() {
        $query = "SELECT t.*, 
                         CASE 
                             WHEN t.order_type = 'material' THEN mo.quantity
                             WHEN t.order_type = 'rental' THEN DATEDIFF(ro.end_date, ro.start_date)
                         END as order_details,
                         CASE 
                             WHEN t.order_type = 'material' THEN m.name
                             WHEN t.order_type = 'rental' THEN CONCAT(v.vehicle_type, ' - ', v.model)
                         END as item_name,
                         CASE 
                             WHEN t.order_type = 'material' THEN u1.name
                             WHEN t.order_type = 'rental' THEN u2.name
                         END as buyer_name,
                         CASE 
                             WHEN t.order_type = 'material' THEN u1.phone_number
                             WHEN t.order_type = 'rental' THEN u2.phone_number
                         END as buyer_phone
                  FROM " . $this->table_name . " t
                  LEFT JOIN material_orders mo ON t.order_id = mo.id AND t.order_type = 'material'
                  LEFT JOIN rental_orders ro ON t.order_id = ro.id AND t.order_type = 'rental'
                  LEFT JOIN materials m ON mo.material_id = m.id
                  LEFT JOIN vehicles v ON ro.vehicle_id = v.id
                  LEFT JOIN users u1 ON mo.buyer_id = u1.id
                  LEFT JOIN users u2 ON ro.buyer_id = u2.id
                  WHERE t.payment_status = 'pending_verification'
                  ORDER BY t.created_at ASC";

        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function verifyPayment($transaction_id, $admin_id, $status, $admin_notes = null) {
        if (!in_array($status, ['paid', 'rejected'])) {
            return false;
        }

        $query = "UPDATE " . $this->table_name . " 
                  SET payment_status = ?, verified_by = ?, verification_timestamp = NOW(), admin_notes = ? 
                  WHERE id = ? AND payment_status = 'pending_verification'";

        $stmt = $this->conn->prepare($query);
        return $stmt->execute([$status, $admin_id, $admin_notes, $transaction_id]);
    }

    public function getTransactionById($transaction_id) {
        $query = "SELECT t.*, 
                         CASE 
                             WHEN t.order_type = 'material' THEN mo.quantity
                             WHEN t.order_type = 'rental' THEN DATEDIFF(ro.end_date, ro.start_date)
                         END as order_details,
                         CASE 
                             WHEN t.order_type = 'material' THEN m.name
                             WHEN t.order_type = 'rental' THEN CONCAT(v.vehicle_type, ' - ', v.model)
                         END as item_name,
                         CASE 
                             WHEN t.order_type = 'material' THEN u1.name
                             WHEN t.order_type = 'rental' THEN u2.name
                         END as buyer_name
                  FROM " . $this->table_name . " t
                  LEFT JOIN material_orders mo ON t.order_id = mo.id AND t.order_type = 'material'
                  LEFT JOIN rental_orders ro ON t.order_id = ro.id AND t.order_type = 'rental'
                  LEFT JOIN materials m ON mo.material_id = m.id
                  LEFT JOIN vehicles v ON ro.vehicle_id = v.id
                  LEFT JOIN users u1 ON mo.buyer_id = u1.id
                  LEFT JOIN users u2 ON ro.buyer_id = u2.id
                  WHERE t.id = ?";

        $stmt = $this->conn->prepare($query);
        $stmt->execute([$transaction_id]);
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }

    private function verifyTransactionOwnership($transaction_id, $user_id) {
        $query = "SELECT t.id 
                  FROM " . $this->table_name . " t
                  LEFT JOIN material_orders mo ON t.order_id = mo.id AND t.order_type = 'material'
                  LEFT JOIN rental_orders ro ON t.order_id = ro.id AND t.order_type = 'rental'
                  WHERE t.id = ? AND (mo.buyer_id = ? OR ro.buyer_id = ?)";

        $stmt = $this->conn->prepare($query);
        $stmt->execute([$transaction_id, $user_id, $user_id]);
        return $stmt->rowCount() > 0;
    }

    public function getTransactionByOrder($order_id, $order_type) {
        $query = "SELECT * FROM " . $this->table_name . " 
                  WHERE order_id = ? AND order_type = ?";

        $stmt = $this->conn->prepare($query);
        $stmt->execute([$order_id, $order_type]);
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }
}
?>
