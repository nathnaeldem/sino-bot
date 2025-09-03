<?php
require_once __DIR__ . '/../config/database.php';

class Order {
    private $conn;
    private $material_orders_table = "material_orders";
    private $rental_orders_table = "rental_orders";

    public function __construct() {
        $database = new Database();
        $this->conn = $database->getConnection();
    }

    // Material Orders
    public function createMaterialOrder($buyer_id, $material_id, $quantity, $destination_lat, $destination_lon, $destination_address, $notes = null) {
        $query = "INSERT INTO " . $this->material_orders_table . " 
                  (buyer_id, material_id, quantity, destination_location_lat, destination_location_lon, destination_address, notes) 
                  VALUES (?, ?, ?, ?, ?, ?, ?)";

        $stmt = $this->conn->prepare($query);
        if ($stmt->execute([$buyer_id, $material_id, $quantity, $destination_lat, $destination_lon, $destination_address, $notes])) {
            return $this->conn->lastInsertId();
        }
        return false;
    }

    public function acceptMaterialOrder($order_id, $transporter_id, $price_etb) {
        $query = "UPDATE " . $this->material_orders_table . " 
                  SET transporter_id = ?, price_etb = ?, order_status = 'accepted' 
                  WHERE id = ? AND order_status = 'pending'";

        $stmt = $this->conn->prepare($query);
        return $stmt->execute([$transporter_id, $price_etb, $order_id]);
    }

    public function updateMaterialOrderStatus($order_id, $status, $user_id, $user_type) {
        // Verify user can update this order
        if ($user_type === 'buyer') {
            $verify_query = "SELECT id FROM " . $this->material_orders_table . " WHERE id = ? AND buyer_id = ?";
        } else {
            $verify_query = "SELECT id FROM " . $this->material_orders_table . " WHERE id = ? AND transporter_id = ?";
        }
        
        $verify_stmt = $this->conn->prepare($verify_query);
        $verify_stmt->execute([$order_id, $user_id]);
        
        if ($verify_stmt->rowCount() === 0) {
            return false;
        }

        $query = "UPDATE " . $this->material_orders_table . " 
                  SET order_status = ? 
                  WHERE id = ?";

        $stmt = $this->conn->prepare($query);
        return $stmt->execute([$status, $order_id]);
    }

    public function getMaterialOrdersByUser($user_id, $user_type) {
        if ($user_type === 'buyer') {
            $query = "SELECT mo.*, m.name as material_name, m.unit_of_measure,
                             u.name as transporter_name, u.phone_number as transporter_phone
                      FROM " . $this->material_orders_table . " mo
                      JOIN materials m ON mo.material_id = m.id
                      LEFT JOIN users u ON mo.transporter_id = u.id
                      WHERE mo.buyer_id = ?
                      ORDER BY mo.created_at DESC";
        } else {
            $query = "SELECT mo.*, m.name as material_name, m.unit_of_measure,
                             u.name as buyer_name, u.phone_number as buyer_phone
                      FROM " . $this->material_orders_table . " mo
                      JOIN materials m ON mo.material_id = m.id
                      JOIN users u ON mo.buyer_id = u.id
                      WHERE mo.transporter_id = ?
                      ORDER BY mo.created_at DESC";
        }

        $stmt = $this->conn->prepare($query);
        $stmt->execute([$user_id]);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function getPendingMaterialOrders($material_ids = null, $lat = null, $lon = null, $radius_km = 50) {
        $query = "SELECT mo.*, m.name as material_name, m.unit_of_measure,
                         u.name as buyer_name, u.phone_number as buyer_phone";
        
        if ($lat && $lon) {
            $query .= ", (6371 * acos(cos(radians(?)) * cos(radians(mo.destination_location_lat)) 
                         * cos(radians(mo.destination_location_lon) - radians(?)) 
                         + sin(radians(?)) * sin(radians(mo.destination_location_lat)))) AS distance";
        }
        
        $query .= " FROM " . $this->material_orders_table . " mo
                   JOIN materials m ON mo.material_id = m.id
                   JOIN users u ON mo.buyer_id = u.id
                   WHERE mo.order_status = 'pending'";
        
        $params = [];
        if ($lat && $lon) {
            $params = [$lat, $lon, $lat];
        }
        
        if ($material_ids && is_array($material_ids)) {
            $placeholders = str_repeat('?,', count($material_ids) - 1) . '?';
            $query .= " AND mo.material_id IN ($placeholders)";
            $params = array_merge($params, $material_ids);
        }
        
        if ($lat && $lon) {
            $query .= " HAVING distance <= ?";
            $params[] = $radius_km;
        }
        
        $query .= " ORDER BY mo.created_at DESC";

        $stmt = $this->conn->prepare($query);
        $stmt->execute($params);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    // Rental Orders
    public function createRentalOrder($buyer_id, $vehicle_id, $start_date, $end_date, $total_cost, $pickup_lat = null, $pickup_lon = null, $pickup_address = null, $notes = null) {
        $query = "INSERT INTO " . $this->rental_orders_table . " 
                  (buyer_id, vehicle_id, start_date, end_date, total_cost_etb, pickup_location_lat, pickup_location_lon, pickup_address, notes) 
                  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)";

        $stmt = $this->conn->prepare($query);
        if ($stmt->execute([$buyer_id, $vehicle_id, $start_date, $end_date, $total_cost, $pickup_lat, $pickup_lon, $pickup_address, $notes])) {
            return $this->conn->lastInsertId();
        }
        return false;
    }

    public function acceptRentalOrder($order_id, $transporter_id) {
        // Verify the transporter owns the vehicle
        $verify_query = "SELECT ro.id FROM " . $this->rental_orders_table . " ro
                        JOIN vehicles v ON ro.vehicle_id = v.id
                        WHERE ro.id = ? AND v.transporter_id = ? AND ro.rental_status = 'pending'";
        
        $verify_stmt = $this->conn->prepare($verify_query);
        $verify_stmt->execute([$order_id, $transporter_id]);
        
        if ($verify_stmt->rowCount() === 0) {
            return false;
        }

        $query = "UPDATE " . $this->rental_orders_table . " 
                  SET rental_status = 'confirmed' 
                  WHERE id = ?";

        $stmt = $this->conn->prepare($query);
        return $stmt->execute([$order_id]);
    }

    public function updateRentalOrderStatus($order_id, $status, $user_id, $user_type) {
        // Verify user can update this order
        if ($user_type === 'buyer') {
            $verify_query = "SELECT id FROM " . $this->rental_orders_table . " WHERE id = ? AND buyer_id = ?";
            $verify_stmt = $this->conn->prepare($verify_query);
            $verify_stmt->execute([$order_id, $user_id]);
        } else {
            $verify_query = "SELECT ro.id FROM " . $this->rental_orders_table . " ro
                            JOIN vehicles v ON ro.vehicle_id = v.id
                            WHERE ro.id = ? AND v.transporter_id = ?";
            $verify_stmt = $this->conn->prepare($verify_query);
            $verify_stmt->execute([$order_id, $user_id]);
        }
        
        if ($verify_stmt->rowCount() === 0) {
            return false;
        }

        $query = "UPDATE " . $this->rental_orders_table . " 
                  SET rental_status = ? 
                  WHERE id = ?";

        $stmt = $this->conn->prepare($query);
        return $stmt->execute([$status, $order_id]);
    }

    public function getRentalOrdersByUser($user_id, $user_type) {
        if ($user_type === 'buyer') {
            $query = "SELECT ro.*, v.vehicle_type, v.model, v.rental_rate_etb_per_day,
                             u.name as transporter_name, u.phone_number as transporter_phone,
                             t.company_name
                      FROM " . $this->rental_orders_table . " ro
                      JOIN vehicles v ON ro.vehicle_id = v.id
                      JOIN users u ON v.transporter_id = u.id
                      JOIN transporters t ON u.id = t.user_id
                      WHERE ro.buyer_id = ?
                      ORDER BY ro.created_at DESC";
        } else {
            $query = "SELECT ro.*, v.vehicle_type, v.model, v.rental_rate_etb_per_day,
                             u.name as buyer_name, u.phone_number as buyer_phone
                      FROM " . $this->rental_orders_table . " ro
                      JOIN vehicles v ON ro.vehicle_id = v.id
                      JOIN users u ON ro.buyer_id = u.id
                      WHERE v.transporter_id = ?
                      ORDER BY ro.created_at DESC";
        }

        $stmt = $this->conn->prepare($query);
        $stmt->execute([$user_id]);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function getMaterialOrderById($order_id) {
        $query = "SELECT mo.*, m.name as material_name, m.unit_of_measure,
                         u1.name as buyer_name, u1.phone_number as buyer_phone,
                         u2.name as transporter_name, u2.phone_number as transporter_phone
                  FROM " . $this->material_orders_table . " mo
                  JOIN materials m ON mo.material_id = m.id
                  JOIN users u1 ON mo.buyer_id = u1.id
                  LEFT JOIN users u2 ON mo.transporter_id = u2.id
                  WHERE mo.id = ?";

        $stmt = $this->conn->prepare($query);
        $stmt->execute([$order_id]);
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }

    public function getRentalOrderById($order_id) {
        $query = "SELECT ro.*, v.vehicle_type, v.model, v.rental_rate_etb_per_day,
                         u1.name as buyer_name, u1.phone_number as buyer_phone,
                         u2.name as transporter_name, u2.phone_number as transporter_phone,
                         t.company_name
                  FROM " . $this->rental_orders_table . " ro
                  JOIN vehicles v ON ro.vehicle_id = v.id
                  JOIN users u1 ON ro.buyer_id = u1.id
                  JOIN users u2 ON v.transporter_id = u2.id
                  JOIN transporters t ON u2.id = t.user_id
                  WHERE ro.id = ?";

        $stmt = $this->conn->prepare($query);
        $stmt->execute([$order_id]);
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }
}
?>
