<?php
use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\SMTP;
use PHPMailer\PHPMailer\Exception;

require_once __DIR__ . '/../vendor/autoload.php';

class EmailService {
    private $smtp_host = 'mail.sinobot.x10.mx';
    private $smtp_port = 587;
    private $smtp_username = 'sinobot.x10.mx';
    private $smtp_password = '55443322@Nd';
    private $from_email = 'sinobot.x10.mx';
    private $from_name = 'SinoBot Marketplace';

    public function sendOTP($to_email, $otp_code, $user_name) {
        $mail = new PHPMailer(true);

        try {
            // Server settings
            $mail->isSMTP();
            $mail->Host = $this->smtp_host;
            $mail->SMTPAuth = true;
            $mail->Username = $this->smtp_username;
            $mail->Password = $this->smtp_password;
            $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
            $mail->Port = $this->smtp_port;

            // Recipients
            $mail->setFrom($this->from_email, $this->from_name);
            $mail->addAddress($to_email, $user_name);

            // Content
            $mail->isHTML(true);
            $mail->Subject = 'Email Verification - SinoBot Marketplace';
            $mail->Body = $this->getOTPEmailTemplate($user_name, $otp_code);

            $mail->send();
            return true;
        } catch (Exception $e) {
            error_log("Email sending failed: " . $mail->ErrorInfo);
            return false;
        }
    }

    private function getOTPEmailTemplate($user_name, $otp_code) {
        return "
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset='UTF-8'>
            <meta name='viewport' content='width=device-width, initial-scale=1.0'>
            <title>Email Verification</title>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background-color: #2c5aa0; color: white; padding: 20px; text-align: center; }
                .content { background-color: #f9f9f9; padding: 30px; }
                .otp-code { background-color: #e8f4fd; border: 2px solid #2c5aa0; padding: 15px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 3px; margin: 20px 0; }
                .footer { background-color: #333; color: white; padding: 15px; text-align: center; font-size: 12px; }
            </style>
        </head>
        <body>
            <div class='container'>
                <div class='header'>
                    <h1>SinoBot Marketplace</h1>
                    <p>Email Verification Required</p>
                </div>
                <div class='content'>
                    <h2>Hello " . htmlspecialchars($user_name) . ",</h2>
                    <p>Thank you for registering with SinoBot Marketplace. To complete your registration, please verify your email address using the verification code below:</p>
                    
                    <div class='otp-code'>" . $otp_code . "</div>
                    
                    <p><strong>Important:</strong></p>
                    <ul>
                        <li>This code will expire in 15 minutes</li>
                        <li>Enter this code in the app to verify your email</li>
                        <li>Do not share this code with anyone</li>
                    </ul>
                    
                    <p>If you didn't create an account with SinoBot Marketplace, please ignore this email.</p>
                </div>
                <div class='footer'>
                    <p>&copy; 2024 SinoBot Marketplace. All rights reserved.</p>
                    <p>Ethiopian Construction Materials & Vehicle Rental Platform</p>
                </div>
            </div>
        </body>
        </html>";
    }
}
?>
