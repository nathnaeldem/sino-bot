<?php
require_once __DIR__ . '/../config/database.php';

class Vehicle {
    private $conn;
    private $table_name = "vehicles";

    public function __construct() {
        $database = new Database();
        $this->conn = $database->getConnection();
    }

    public function addVehicle($transporter_id, $vehicle_type, $model, $description, $rental_rate, $image_url = null) {
        $query = "INSERT INTO " . $this->table_name . " 
                  (transporter_id, vehicle_type, model, description, rental_rate_etb_per_day, image_url) 
                  VALUES (?, ?, ?, ?, ?, ?)";

        $stmt = $this->conn->prepare($query);
        return $stmt->execute([$transporter_id, $vehicle_type, $model, $description, $rental_rate, $image_url]);
    }

    public function getVehiclesByTransporter($transporter_id) {
        $query = "SELECT * FROM " . $this->table_name . " 
                  WHERE transporter_id = ? 
                  ORDER BY created_at DESC";

        $stmt = $this->conn->prepare($query);
        $stmt->execute([$transporter_id]);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function getAllAvailableVehicles($vehicle_type = null, $max_rate = null, $lat = null, $lon = null, $radius_km = 50) {
        $query = "SELECT v.*, u.name as transporter_name, u.phone_number, u.verification_status,
                         t.company_name, t.current_location_lat, t.current_location_lon";
        
        if ($lat && $lon) {
            $query .= ", (6371 * acos(cos(radians(?)) * cos(radians(t.current_location_lat)) 
                         * cos(radians(t.current_location_lon) - radians(?)) 
                         + sin(radians(?)) * sin(radians(t.current_location_lat)))) AS distance";
        }
        
        $query .= " FROM " . $this->table_name . " v
                   JOIN users u ON v.transporter_id = u.id
                   JOIN transporters t ON u.id = t.user_id
                   WHERE v.is_available = TRUE AND t.is_available = TRUE";
        
        $params = [];
        if ($lat && $lon) {
            $params = [$lat, $lon, $lat];
        }
        
        if ($vehicle_type) {
            $query .= " AND v.vehicle_type = ?";
            $params[] = $vehicle_type;
        }
        
        if ($max_rate) {
            $query .= " AND v.rental_rate_etb_per_day <= ?";
            $params[] = $max_rate;
        }
        
        if ($lat && $lon) {
            $query .= " HAVING distance <= ?";
            $params[] = $radius_km;
        }
        
        $query .= " ORDER BY u.verification_status DESC, v.rental_rate_etb_per_day ASC";
        
        if ($lat && $lon) {
            $query .= ", distance ASC";
        }

        $stmt = $this->conn->prepare($query);
        $stmt->execute($params);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function getVehicleById($id) {
        $query = "SELECT v.*, u.name as transporter_name, u.phone_number, u.verification_status,
                         t.company_name, t.current_location_lat, t.current_location_lon
                  FROM " . $this->table_name . " v
                  JOIN users u ON v.transporter_id = u.id
                  JOIN transporters t ON u.id = t.user_id
                  WHERE v.id = ?";

        $stmt = $this->conn->prepare($query);
        $stmt->execute([$id]);
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }

    public function updateVehicle($id, $transporter_id, $vehicle_type, $model, $description, $rental_rate, $image_url = null, $is_available = true) {
        $query = "UPDATE " . $this->table_name . " 
                  SET vehicle_type = ?, model = ?, description = ?, rental_rate_etb_per_day = ?, 
                      image_url = ?, is_available = ? 
                  WHERE id = ? AND transporter_id = ?";

        $stmt = $this->conn->prepare($query);
        return $stmt->execute([$vehicle_type, $model, $description, $rental_rate, $image_url, $is_available, $id, $transporter_id]);
    }

    public function deleteVehicle($id, $transporter_id) {
        $query = "DELETE FROM " . $this->table_name . " 
                  WHERE id = ? AND transporter_id = ?";

        $stmt = $this->conn->prepare($query);
        return $stmt->execute([$id, $transporter_id]);
    }

    public function checkAvailability($vehicle_id, $start_date, $end_date) {
        $query = "SELECT COUNT(*) as conflicts 
                  FROM rental_orders 
                  WHERE vehicle_id = ? 
                  AND rental_status IN ('confirmed', 'active')
                  AND ((start_date <= ? AND end_date >= ?) 
                       OR (start_date <= ? AND end_date >= ?)
                       OR (start_date >= ? AND end_date <= ?))";

        $stmt = $this->conn->prepare($query);
        $stmt->execute([$vehicle_id, $start_date, $start_date, $end_date, $end_date, $start_date, $end_date]);
        $result = $stmt->fetch(PDO::FETCH_ASSOC);
        
        return $result['conflicts'] == 0;
    }
}
?>
