<?php
require_once __DIR__ . '/../vendor/autoload.php';
use Firebase\JWT\JWT;
use Firebase\JWT\Key;

class JWTHandler {
    private $secret_key = '8f2a9c4e6b1d7f3a5e8c2b9f4d6a1e7c';
    private $issuer = 'sinobot.x10.mx';
    private $audience = 'sinobot_users';
    private $expiry = 86400; // 24 hours

    public function generateToken($user_id, $user_type, $email) {
        $issued_at = time();
        $expiration_time = $issued_at + $this->expiry;
        
        $payload = array(
            'iss' => $this->issuer,
            'aud' => $this->audience,
            'iat' => $issued_at,
            'exp' => $expiration_time,
            'data' => array(
                'user_id' => $user_id,
                'user_type' => $user_type,
                'email' => $email
            )
        );

        return JWT::encode($payload, $this->secret_key, 'HS256');
    }

    public function validateToken($token) {
        try {
            $decoded = JWT::decode($token, new Key($this->secret_key, 'HS256'));
            return (array) $decoded->data;
        } catch (Exception $e) {
            return false;
        }
    }

    public function getTokenFromHeaders() {
        $headers = getallheaders();
        
        if (isset($headers['Authorization'])) {
            $auth_header = $headers['Authorization'];
            if (preg_match('/Bearer\s(\S+)/', $auth_header, $matches)) {
                return $matches[1];
            }
        }
        
        return null;
    }
}
?>
