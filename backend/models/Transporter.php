<?php
require_once __DIR__ . '/../config/database.php';

class Transporter {
    private $conn;
    private $table_name = "transporters";

    public function __construct() {
        $database = new Database();
        $this->conn = $database->getConnection();
    }

    public function createProfile($user_id, $company_name, $materials_offered, $truck_plate_number, $truck_capacity, $lat, $lon) {
        $query = "INSERT INTO " . $this->table_name . " 
                  (user_id, company_name, materials_offered, truck_plate_number, truck_capacity_in_tons, current_location_lat, current_location_lon) 
                  VALUES (?, ?, ?, ?, ?, ?, ?)";

        $stmt = $this->conn->prepare($query);
        $materials_json = json_encode($materials_offered);
        
        return $stmt->execute([$user_id, $company_name, $materials_json, $truck_plate_number, $truck_capacity, $lat, $lon]);
    }

    public function updateProfile($user_id, $company_name, $materials_offered, $truck_plate_number, $truck_capacity, $lat, $lon) {
        $query = "UPDATE " . $this->table_name . " 
                  SET company_name = ?, materials_offered = ?, truck_plate_number = ?, 
                      truck_capacity_in_tons = ?, current_location_lat = ?, current_location_lon = ? 
                  WHERE user_id = ?";

        $stmt = $this->conn->prepare($query);
        $materials_json = json_encode($materials_offered);
        
        return $stmt->execute([$company_name, $materials_json, $truck_plate_number, $truck_capacity, $lat, $lon, $user_id]);
    }

    public function updateAvailability($user_id, $is_available) {
        $query = "UPDATE " . $this->table_name . " 
                  SET is_available = ? 
                  WHERE user_id = ?";

        $stmt = $this->conn->prepare($query);
        return $stmt->execute([$is_available, $user_id]);
    }

    public function getProfile($user_id) {
        $query = "SELECT t.*, u.name, u.phone_number, u.verification_status 
                  FROM " . $this->table_name . " t
                  JOIN users u ON t.user_id = u.id 
                  WHERE t.user_id = ?";

        $stmt = $this->conn->prepare($query);
        $stmt->execute([$user_id]);
        
        $result = $stmt->fetch(PDO::FETCH_ASSOC);
        if ($result && $result['materials_offered']) {
            $result['materials_offered'] = json_decode($result['materials_offered'], true);
        }
        
        return $result;
    }

    public function getDashboard($user_id) {
        // Get transporter profile
        $profile = $this->getProfile($user_id);
        
        // Get pending orders count
        $orders_query = "SELECT COUNT(*) as pending_orders 
                        FROM material_orders 
                        WHERE transporter_id = ? AND order_status = 'pending'";
        $orders_stmt = $this->conn->prepare($orders_query);
        $orders_stmt->execute([$user_id]);
        $orders_count = $orders_stmt->fetch(PDO::FETCH_ASSOC);
        
        // Get rental orders count
        $rentals_query = "SELECT COUNT(*) as pending_rentals 
                         FROM rental_orders ro
                         JOIN vehicles v ON ro.vehicle_id = v.id
                         WHERE v.transporter_id = ? AND ro.rental_status = 'pending'";
        $rentals_stmt = $this->conn->prepare($rentals_query);
        $rentals_stmt->execute([$user_id]);
        $rentals_count = $rentals_stmt->fetch(PDO::FETCH_ASSOC);
        
        return [
            'profile' => $profile,
            'pending_material_orders' => $orders_count['pending_orders'],
            'pending_rental_orders' => $rentals_count['pending_rentals']
        ];
    }
}
?>
