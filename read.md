###  **Problem Statement**

The supply chain for construction materials and equipment rental in Ethiopia is fragmented, inefficient, and lacks a central point of trust. Buyers struggle to find reliable transporters for materials like stone, sand, and soil, and have limited options for renting construction vehicles. Transporters, who act as the direct suppliers, lack a streamlined way to market their materials and rental vehicles to a wider audience. The core problem is the absence of a verified digital marketplace that directly connects buyers with transporters, facilitating transparent material purchases and vehicle rentals through a secure, verifiable payment system.

### **Detailed Implementation Plan**

#### **Phase 1: Core System Architecture & Backend (PHP)**

The backend will be redesigned to support a two-sided marketplace of buyers and transporters, including material sales, vehicle rentals, and a proof-of-payment system.

**1\. Database Schema:**

* **users table:** id, name, phone\_number, user\_type ('buyer', 'transporter'), verification\_status ('unverified', 'basic\_kyc', 'fully\_verified').  
* **transporters table:** user\_id (foreign key), company\_name (optional), materials\_offered (JSON array: e.g., \["stone", "sand"\]), truck\_plate\_number, truck\_capacity\_in\_tons, current\_location\_lat, current\_location\_lon, is\_available.  
* **materials table:** id, name ("Stone", "Sand", "Soil"), unit\_of\_measure ("cubic meter", "truckload").  
* **vehicles table:** id, transporter\_id (foreign key to users), vehicle\_type (e.g., "Excavator", "Dump Truck"), model, description, rental\_rate\_etb\_per\_day, image\_url, is\_available.  
* **material\_orders table:** id, buyer\_id, transporter\_id, material\_id, quantity, destination\_location\_lat, destination\_location\_lon, order\_status ('pending', 'accepted', 'in\_transit', 'delivered'), price\_etb, creation\_timestamp.  
* **rental\_orders table:** id, buyer\_id, vehicle\_id, start\_date, end\_date, total\_cost\_etb, rental\_status ('pending', 'confirmed', 'active', 'completed').  
* **transactions table:** id, order\_id (can link to either material\_orders or rental\_orders), order\_type ('material', 'rental'), amount, payment\_status ('pending\_payment', 'pending\_verification', 'paid', 'rejected'), proof\_image\_blob, creation\_timestamp, verification\_timestamp.  
* **user\_verification table:** id, user\_id, document\_type, document\_url, selfie\_url, status ('pending', 'approved', 'rejected').

**2\. API Endpoints:**

* **User Management & Verification:**  
  * POST /api/register: Register a new buyer or transporter.  
  * POST /api/login: Authenticate a user.  
  * POST /api/kyc/submit: User submits documents for full verification.  
* **Transporter & Vehicle Management:**  
  * POST /api/transporter/availability: Update availability for material transport.  
  * POST /api/vehicles/add: **(Requires full\_kyc)** A transporter adds a new vehicle for rent.  
  * PUT /api/vehicles/{id}: Update vehicle details or availability.  
* **Ordering Endpoints:**  
  * POST /api/orders/materials/create: A buyer creates a new order for materials.  
  * POST /api/orders/rentals/create: A buyer requests to rent a vehicle.  
  * POST /api/orders/{id}/accept: A transporter accepts a material or rental order.  
* **Payment & Verification Endpoints:**  
  * POST /api/transactions/{id}/upload-proof: A buyer uploads an image blob as proof of payment. This changes payment\_status to 'pending\_verification'.  
  * GET /api/admin/transactions/pending: (For Admin) Fetches all transactions with 'pending\_verification' status.  
  * POST /api/admin/transactions/{id}/verify: (For Admin) An admin marks the transaction as 'paid' or 'rejected' after reviewing the proof.

#### **Phase 2: Frontend (React Native Expo)**

The frontend will provide a seamless experience for both purchasing materials and renting vehicles.

**1\. Core User Flows:**

* **Marketplace:** A unified view where users can switch between browsing "Materials" (Stone, Sand, Soil) and "Vehicle Rentals".  
* **Transporter Profile:** Profiles will now show two sections: "Materials Supplied" and "Vehicles for Rent".  
* **Rental System UI:**  
  * A dedicated "Vehicle Rental" section with a searchable catalog of available equipment.  
  * Detailed vehicle pages with images, descriptions, daily rates, and an availability calendar.  
  * A simple booking flow where buyers select dates and confirm the rental request.  
* **Payment & Proof Upload:**  
  * After a transporter accepts an order, the buyer's order screen will show a "Mark as Paid" button.  
  * Tapping this button will open the device's camera or photo library to select and upload the proof of payment.  
  * The order status for both buyer and transporter will clearly display "Payment Pending Verification" until an admin approves it.  
  * Users receive a push notification once the payment is successfully verified and marked as "Paid".

#### **Phase 3: Monetization Strategy**

The monetization model will apply to both streams of revenue on the platform.

1. **Commission on Transactions:** The app will take a percentage commission on the total value of both **material orders** and **vehicle rental fees**. Lower commission rates can be offered to fully verified users to incentivize verification and build trust on the platform.  
2. **Featured Listings:** Fully verified transporters can pay a fee to have their materials or rental vehicles featured at the top of search results for a limited time.

This revised plan directly incorporates your feedback, creating a more focused and powerful platform for the Ethiopian construction market.


# Database Configuration
DB_HOST=localhost
DB_NAME=zkfxjwee_sinobot
DB_USER=zkfxjwee_sinobot
DB_PASSWORD=55443322@Nd

# JWT Configuration
JWT_SECRET=8f2a9c4e6b1d7f3a5e8c2b9f4d6a1e7c
JWT_EXPIRY=86400

# Environment
APP_ENV=development

# File Upload Configuration
UPLOAD_MAX_SIZE=5242880
UPLOAD_PATH=../uploads/

# Email Configuration (for OTP)
SMTP_HOST=mail.sinobot.x10.mx
SMTP_PORT=587
SMTP_USERNAME=sinobot.x10.mx
SMTP_PASSWORD=55443322@Nd
SMTP_FROM_EMAIL=sinobot.x10.mx
SMTP_FROM_NAME="SinoBot Marketplace"