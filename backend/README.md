# SinoBot Marketplace Backend API

## Overview
Backend API for SinoBot Construction Materials & Vehicle Rental Marketplace built with PHP and MySQL.

## Setup Instructions

### 1. Install Dependencies
```bash
cd backend
composer install
```

### 2. Database Setup
1. Create MySQL database: `zkfxjwee_sinobot`
2. Import schema: `mysql -u username -p zkfxjwee_sinobot < database/schema.sql`
3. Update database credentials in `config/database.php` if needed

### 3. Email Configuration
Update SMTP settings in `config/email.php` for OTP email delivery.

### 4. File Permissions
```bash
chmod 755 uploads/
chmod 755 uploads/payment_proofs/
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration with email OTP
- `POST /api/auth/verify-otp` - Verify email OTP
- `POST /api/auth/resend-otp` - Resend OTP code
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile

### Materials
- `GET /api/materials/list` - Get all materials
- `GET /api/materials/transporters?material_id=X&lat=Y&lon=Z` - Get transporters by material

### Transporter Management
- `POST /api/transporter/profile` - Create transporter profile
- `GET /api/transporter/profile` - Get transporter profile
- `PUT /api/transporter/profile` - Update transporter profile
- `PUT /api/transporter/availability` - Update availability status
- `GET /api/transporter/dashboard` - Get transporter dashboard

### Vehicle Management
- `POST /api/vehicles/add` - Add vehicle (requires full verification)
- `GET /api/vehicles/list` - Get available vehicles
- `GET /api/vehicles/details?id=X` - Get vehicle details

### Material Orders
- `POST /api/orders/materials/create` - Create material order
- `GET /api/orders/materials/list` - Get user's material orders
- `GET /api/orders/materials/pending` - Get pending orders (transporters)
- `PUT /api/orders/materials/accept` - Accept material order
- `PUT /api/orders/materials/status` - Update order status

### Rental Orders
- `POST /api/orders/rentals/create` - Create rental order
- `GET /api/orders/rentals/list` - Get user's rental orders
- `PUT /api/orders/rentals/accept` - Accept rental order
- `PUT /api/orders/rentals/status` - Update rental status

### Transactions & Payments
- `POST /api/transactions/upload-proof` - Upload payment proof
- `GET /api/transactions/list` - Get user transactions

### Admin (Payment Verification)
- `GET /api/admin/transactions/pending?admin_key=X` - Get pending verifications
- `PUT /api/admin/transactions/verify` - Verify payment

## Request/Response Format

### Authentication Required
Include JWT token in Authorization header:
```
Authorization: Bearer <jwt_token>
```

### Standard Response Format
```json
{
  "success": true|false,
  "message": "Response message",
  "data": {} // Optional data payload
}
```

## User Types
- **buyer**: Can create orders and make payments
- **transporter**: Can accept orders and manage vehicles/materials

## Verification Levels
- **unverified**: Basic account
- **basic_kyc**: Phone/email verified
- **fully_verified**: Document verification complete (required for vehicle rentals)

## Order Statuses

### Material Orders
- `pending` - Waiting for transporter
- `accepted` - Transporter accepted with price
- `in_transit` - Material being delivered
- `delivered` - Order completed
- `cancelled` - Order cancelled

### Rental Orders
- `pending` - Waiting for confirmation
- `confirmed` - Transporter confirmed
- `active` - Vehicle in use
- `completed` - Rental finished
- `cancelled` - Rental cancelled

## Payment Statuses
- `pending_payment` - Waiting for buyer payment
- `pending_verification` - Payment proof uploaded, awaiting admin verification
- `paid` - Payment verified and approved
- `rejected` - Payment proof rejected

## File Upload
Payment proof images are stored in `uploads/payment_proofs/` directory.
Supported formats: JPEG, PNG (max 5MB)

## Security Features
- JWT token authentication
- Password hashing with bcrypt
- SQL injection protection with prepared statements
- File upload validation
- CORS configuration
- Input validation and sanitization

## Error Handling
- HTTP status codes for different error types
- Detailed error messages in JSON format
- Server error logging for debugging
