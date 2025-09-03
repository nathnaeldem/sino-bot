<?php
require_once __DIR__ . '/../config/database.php';

class Material {
    private $conn;
    private $table_name = "materials";

    public function __construct() {
        $database = new Database();
        $this->conn = $database->getConnection();
    }

    public function getAllMaterials() {
        $query = "SELECT id, name, unit_of_measure, description 
                  FROM " . $this->table_name . " 
                  ORDER BY name ASC";

        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function getMaterialById($id) {
        $query = "SELECT id, name, unit_of_measure, description 
                  FROM " . $this->table_name . " 
                  WHERE id = ?";

        $stmt = $this->conn->prepare($query);
        $stmt->execute([$id]);
        
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }

    public function getTransportersByMaterial($material_id, $lat = null, $lon = null, $radius_km = 50) {
        $query = "SELECT u.id, u.name, u.phone_number, u.verification_status,
                         t.company_name, t.truck_plate_number, t.truck_capacity_in_tons,
                         t.current_location_lat, t.current_location_lon, t.is_available";
        
        if ($lat && $lon) {
            $query .= ", (6371 * acos(cos(radians(?)) * cos(radians(t.current_location_lat)) 
                         * cos(radians(t.current_location_lon) - radians(?)) 
                         + sin(radians(?)) * sin(radians(t.current_location_lat)))) AS distance";
        }
        
        $query .= " FROM users u 
                   JOIN transporters t ON u.id = t.user_id 
                   WHERE u.user_type = 'transporter' 
                   AND t.is_available = TRUE 
                   AND JSON_CONTAINS(t.materials_offered, ?)";
        
        if ($lat && $lon) {
            $query .= " HAVING distance <= ?";
        }
        
        $query .= " ORDER BY u.verification_status DESC";
        
        if ($lat && $lon) {
            $query .= ", distance ASC";
        }

        $stmt = $this->conn->prepare($query);
        
        $material_json = json_encode((string)$material_id);
        
        if ($lat && $lon) {
            $stmt->execute([$lat, $lon, $lat, $material_json, $radius_km]);
        } else {
            $stmt->execute([$material_json]);
        }
        
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
}
?>
