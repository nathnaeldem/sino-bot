-- SinoBot Marketplace Database Schema
-- Created: 2024-09-03

-- Users table - Core user information
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    phone_number VARCHAR(20) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    user_type ENUM('buyer', 'transporter') NOT NULL,
    verification_status ENUM('unverified', 'basic_kyc', 'fully_verified') DEFAULT 'unverified',
    email_verified BOOLEAN DEFAULT FALSE,
    otp_code VARCHAR(6) NULL,
    otp_expires_at TIMESTAMP NULL,
    otp_attempts INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Transporters table - Extended profile for transporters
CREATE TABLE transporters (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    company_name VARCHAR(255) NULL,
    materials_offered JSON NULL,
    truck_plate_number VARCHAR(20) NULL,
    truck_capacity_in_tons DECIMAL(5,2) NULL,
    current_location_lat DECIMAL(10, 8) NULL,
    current_location_lon DECIMAL(11, 8) NULL,
    is_available BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_location (current_location_lat, current_location_lon),
    INDEX idx_availability (is_available)
);

-- Materials table - Available construction materials
CREATE TABLE materials (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    unit_of_measure VARCHAR(50) NOT NULL,
    description TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default materials
INSERT INTO materials (name, unit_of_measure, description) VALUES
('Stone', 'cubic meter', 'Construction stone for building foundations and walls'),
('Sand', 'cubic meter', 'Fine sand for concrete mixing and construction'),
('Soil', 'cubic meter', 'Quality soil for landscaping and foundation work'),
('Gravel', 'cubic meter', 'Gravel for road construction and concrete aggregate'),
('Cement', 'bag', 'Portland cement for construction projects');

-- Vehicles table - Rental vehicles offered by transporters
CREATE TABLE vehicles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    transporter_id INT NOT NULL,
    vehicle_type VARCHAR(100) NOT NULL,
    model VARCHAR(100) NULL,
    description TEXT NULL,
    rental_rate_etb_per_day DECIMAL(10,2) NOT NULL,
    image_url VARCHAR(500) NULL,
    is_available BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (transporter_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_vehicle_type (vehicle_type),
    INDEX idx_availability (is_available),
    INDEX idx_rate (rental_rate_etb_per_day)
);

-- Material orders table - Orders for construction materials
CREATE TABLE material_orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    buyer_id INT NOT NULL,
    transporter_id INT NULL,
    material_id INT NOT NULL,
    quantity DECIMAL(10,2) NOT NULL,
    destination_location_lat DECIMAL(10, 8) NOT NULL,
    destination_location_lon DECIMAL(11, 8) NOT NULL,
    destination_address TEXT NULL,
    order_status ENUM('pending', 'accepted', 'in_transit', 'delivered', 'cancelled') DEFAULT 'pending',
    price_etb DECIMAL(10,2) NULL,
    notes TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (buyer_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (transporter_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (material_id) REFERENCES materials(id) ON DELETE CASCADE,
    INDEX idx_buyer (buyer_id),
    INDEX idx_transporter (transporter_id),
    INDEX idx_status (order_status),
    INDEX idx_created (created_at)
);

-- Rental orders table - Vehicle rental orders
CREATE TABLE rental_orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    buyer_id INT NOT NULL,
    vehicle_id INT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    total_cost_etb DECIMAL(10,2) NOT NULL,
    rental_status ENUM('pending', 'confirmed', 'active', 'completed', 'cancelled') DEFAULT 'pending',
    pickup_location_lat DECIMAL(10, 8) NULL,
    pickup_location_lon DECIMAL(11, 8) NULL,
    pickup_address TEXT NULL,
    notes TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (buyer_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE,
    INDEX idx_buyer (buyer_id),
    INDEX idx_vehicle (vehicle_id),
    INDEX idx_status (rental_status),
    INDEX idx_dates (start_date, end_date)
);

-- Transactions table - Payment tracking for both material and rental orders
CREATE TABLE transactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    order_type ENUM('material', 'rental') NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    payment_status ENUM('pending_payment', 'pending_verification', 'paid', 'rejected') DEFAULT 'pending_payment',
    proof_image_path VARCHAR(500) NULL,
    payment_method VARCHAR(100) NULL,
    transaction_reference VARCHAR(255) NULL,
    admin_notes TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    verification_timestamp TIMESTAMP NULL,
    verified_by INT NULL,
    FOREIGN KEY (verified_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_order (order_id, order_type),
    INDEX idx_status (payment_status),
    INDEX idx_verification (verification_timestamp)
);

-- User verification table - KYC documents and verification status
CREATE TABLE user_verification (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    document_type ENUM('national_id', 'passport', 'driving_license', 'business_license') NOT NULL,
    document_url VARCHAR(500) NOT NULL,
    selfie_url VARCHAR(500) NOT NULL,
    status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
    rejection_reason TEXT NULL,
    verified_by INT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    verified_at TIMESTAMP NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (verified_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_user (user_id),
    INDEX idx_status (status)
);

-- Admin users table - For admin panel access
CREATE TABLE admin_users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('super_admin', 'admin', 'moderator') DEFAULT 'admin',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP NULL
);

-- Insert default admin user (password: admin123)
INSERT INTO admin_users (username, email, password_hash, role) VALUES
('admin', 'admin@sinobot.x10.mx', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'super_admin');

-- Create indexes for better performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_phone ON users(phone_number);
CREATE INDEX idx_users_type ON users(user_type);
CREATE INDEX idx_users_verification ON users(verification_status);

-- Create full-text search indexes
ALTER TABLE materials ADD FULLTEXT(name, description);
ALTER TABLE vehicles ADD FULLTEXT(vehicle_type, model, description);
