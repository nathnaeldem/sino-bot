<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/email.php';

class User {
    private $conn;
    private $table_name = "users";
    private $email_service;

    public function __construct() {
        $database = new Database();
        $this->conn = $database->getConnection();
        $this->email_service = new EmailService();
    }

    public function register($name, $phone_number, $email, $password, $user_type) {
        // Check if user already exists
        if ($this->emailExists($email) || $this->phoneExists($phone_number)) {
            return ['success' => false, 'message' => 'User with this email or phone number already exists'];
        }

        // Generate OTP
        $otp_code = $this->generateOTP();
        $otp_expires_at = date('Y-m-d H:i:s', time() + (15 * 60)); // 15 minutes

        $query = "INSERT INTO " . $this->table_name . " 
                  (name, phone_number, email, password_hash, user_type, otp_code, otp_expires_at) 
                  VALUES (?, ?, ?, ?, ?, ?, ?)";

        $stmt = $this->conn->prepare($query);
        $password_hash = password_hash($password, PASSWORD_DEFAULT);

        if ($stmt->execute([$name, $phone_number, $email, $password_hash, $user_type, $otp_code, $otp_expires_at])) {
            // Send OTP email
            if ($this->email_service->sendOTP($email, $otp_code, $name)) {
                return [
                    'success' => true, 
                    'message' => 'Registration successful. Please check your email for verification code.',
                    'user_id' => $this->conn->lastInsertId()
                ];
            } else {
                return ['success' => false, 'message' => 'Registration successful but failed to send verification email'];
            }
        }

        return ['success' => false, 'message' => 'Registration failed'];
    }

    public function verifyOTP($email, $otp_code) {
        $query = "SELECT id, name, otp_code, otp_expires_at, otp_attempts 
                  FROM " . $this->table_name . " 
                  WHERE email = ? AND email_verified = FALSE";

        $stmt = $this->conn->prepare($query);
        $stmt->execute([$email]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$user) {
            return ['success' => false, 'message' => 'User not found or already verified'];
        }

        // Check attempt limit
        if ($user['otp_attempts'] >= 5) {
            return ['success' => false, 'message' => 'Too many failed attempts. Please request a new OTP.'];
        }

        // Check expiration
        if (strtotime($user['otp_expires_at']) < time()) {
            return ['success' => false, 'message' => 'OTP has expired. Please request a new one.'];
        }

        // Increment attempts
        $this->incrementOTPAttempts($email);

        // Verify OTP
        if ($user['otp_code'] === $otp_code) {
            // Mark email as verified
            $update_query = "UPDATE " . $this->table_name . " 
                           SET email_verified = TRUE, otp_code = NULL, otp_expires_at = NULL, otp_attempts = 0 
                           WHERE email = ?";
            $update_stmt = $this->conn->prepare($update_query);
            $update_stmt->execute([$email]);

            return [
                'success' => true, 
                'message' => 'Email verified successfully',
                'user_id' => $user['id']
            ];
        }

        return ['success' => false, 'message' => 'Invalid OTP code'];
    }

    public function resendOTP($email) {
        $query = "SELECT id, name, otp_attempts FROM " . $this->table_name . " 
                  WHERE email = ? AND email_verified = FALSE";

        $stmt = $this->conn->prepare($query);
        $stmt->execute([$email]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$user) {
            return ['success' => false, 'message' => 'User not found or already verified'];
        }

        // Generate new OTP
        $otp_code = $this->generateOTP();
        $otp_expires_at = date('Y-m-d H:i:s', time() + (15 * 60));

        $update_query = "UPDATE " . $this->table_name . " 
                        SET otp_code = ?, otp_expires_at = ?, otp_attempts = 0 
                        WHERE email = ?";
        $update_stmt = $this->conn->prepare($update_query);

        if ($update_stmt->execute([$otp_code, $otp_expires_at, $email])) {
            if ($this->email_service->sendOTP($email, $otp_code, $user['name'])) {
                return ['success' => true, 'message' => 'New OTP sent to your email'];
            }
        }

        return ['success' => false, 'message' => 'Failed to resend OTP'];
    }

    public function login($email, $password) {
        $query = "SELECT id, name, phone_number, email, password_hash, user_type, verification_status, email_verified 
                  FROM " . $this->table_name . " 
                  WHERE email = ?";

        $stmt = $this->conn->prepare($query);
        $stmt->execute([$email]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$user) {
            return ['success' => false, 'message' => 'Invalid email or password'];
        }

        if (!$user['email_verified']) {
            return ['success' => false, 'message' => 'Please verify your email before logging in'];
        }

        if (password_verify($password, $user['password_hash'])) {
            unset($user['password_hash']);
            return [
                'success' => true, 
                'message' => 'Login successful',
                'user' => $user
            ];
        }

        return ['success' => false, 'message' => 'Invalid email or password'];
    }

    public function getUserById($user_id) {
        $query = "SELECT id, name, phone_number, email, user_type, verification_status, email_verified, created_at 
                  FROM " . $this->table_name . " 
                  WHERE id = ?";

        $stmt = $this->conn->prepare($query);
        $stmt->execute([$user_id]);
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }

    public function updateProfile($user_id, $name, $phone_number) {
        $query = "UPDATE " . $this->table_name . " 
                  SET name = ?, phone_number = ? 
                  WHERE id = ?";

        $stmt = $this->conn->prepare($query);
        return $stmt->execute([$name, $phone_number, $user_id]);
    }

    private function emailExists($email) {
        $query = "SELECT id FROM " . $this->table_name . " WHERE email = ?";
        $stmt = $this->conn->prepare($query);
        $stmt->execute([$email]);
        return $stmt->rowCount() > 0;
    }

    private function phoneExists($phone_number) {
        $query = "SELECT id FROM " . $this->table_name . " WHERE phone_number = ?";
        $stmt = $this->conn->prepare($query);
        $stmt->execute([$phone_number]);
        return $stmt->rowCount() > 0;
    }

    private function generateOTP() {
        return str_pad(rand(0, 999999), 6, '0', STR_PAD_LEFT);
    }

    private function incrementOTPAttempts($email) {
        $query = "UPDATE " . $this->table_name . " 
                  SET otp_attempts = otp_attempts + 1 
                  WHERE email = ?";
        $stmt = $this->conn->prepare($query);
        $stmt->execute([$email]);
    }
}
?>
