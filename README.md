# 🛒 MultiMart — Amazon-like Multivendor E-Commerce Platform

A full-featured multivendor marketplace where vendors can register and list products, and consumers can browse, cart, order, and track deliveries.

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [System Architecture](#system-architecture)
- [API Integrations](#api-integrations)
- [Database Schema](#database-schema)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Folder Structure](#folder-structure)
- [Roadmap](#roadmap)

---

## 🌐 Overview

MultiMart is a scalable multivendor e-commerce platform with three types of users:

- **Admin** — manages the platform, approves vendors, handles disputes
- **Vendor** — registers, lists products, manages inventory and orders
- **Consumer** — browses products, adds to cart, places orders, tracks delivery

---

## ✨ Features

### 👤 Authentication & User Management
- Consumer & Vendor registration with email verification
- JWT-based login with refresh tokens
- Google / Facebook OAuth login
- Role-based access control (Admin / Vendor / Consumer)
- Password reset via email OTP

### 🏪 Vendor Panel
- Vendor registration with document verification
- Shop profile (logo, banner, description, ratings)
- Product listing with images, variants (size, color), pricing, stock
- Inventory management with low-stock alerts
- Order management (accept / reject / dispatch)
- Revenue dashboard with charts
- Payout management (bank account / UPI integration)

### 🛍️ Consumer Panel
- Browse products by category, brand, price range
- Search with filters and sorting
- Product detail page with reviews & ratings
- Add to Cart / Wishlist
- Address book (multiple delivery addresses)
- Checkout with multiple payment methods
- Order history and invoice download
- Real-time order tracking

### 📦 Order Management
- Multi-vendor cart (single checkout, multiple vendors)
- Order splitting per vendor automatically
- Order status: Placed → Confirmed → Dispatched → Out for Delivery → Delivered
- Return / Refund request system
- Email & SMS notifications at each stage

### 💳 Payments
- Credit / Debit card (Stripe / Razorpay)
- UPI / Net Banking
- Wallet system (store credits)
- Cash on Delivery
- Automatic vendor payout after order completion

### 🚚 Delivery & Tracking
- Shiprocket / Delhivery API integration
- Real-time tracking link sent via SMS/email
- Estimated delivery date shown at checkout
- Delivery partner assignment

### ⭐ Reviews & Ratings
- Product reviews with photos
- Vendor/Shop ratings
- Admin moderation of reviews

### 🔔 Notifications
- Email notifications (Nodemailer / SendGrid)
- SMS notifications (Twilio)
- Push notifications (Firebase FCM)
- In-app notification center

### 🛡️ Admin Panel
- Dashboard with sales analytics
- Vendor approval / suspension
- Product moderation
- Category & brand management
- Coupon / discount management
- Dispute resolution center
- Platform commission settings

---

## 🛠️ Tech Stack

### Frontend
- **Framework:** React.js / Next.js
- **State Management:** Redux Toolkit
- **Styling:** Tailwind CSS
- **HTTP Client:** Axios
- **Maps:** Google Maps API

### Backend
- **Runtime:** Node.js
- **Framework:** Express.js
- **Authentication:** JWT + bcrypt
- **ORM:** Prisma / Mongoose

### Database
- **Primary DB:** PostgreSQL (relational data) or MongoDB
- **Cache:** Redis (sessions, cart, rate limiting)
- **File Storage:** AWS S3 / Cloudinary (product images)

### DevOps
- **Containerization:** Docker + Docker Compose
- **Hosting:** AWS EC2 / Railway / Render
- **CI/CD:** GitHub Actions

---

## 🏗️ System Architecture

```
Consumer/Vendor Browser
        │
        ▼
   Next.js Frontend
        │
        ▼
   API Gateway (Express.js)
        │
   ┌────┴────────────────────┐
   │                         │
Auth Service           Product Service
   │                         │
Order Service          Payment Service
   │                         │
Notification Service   Tracking Service
   │
PostgreSQL / MongoDB
   │
Redis Cache
```

---

## 🔌 API Integrations

| Feature | API / Service | Purpose |
|---|---|---|
| Payments | Razorpay / Stripe | Payment gateway |
| SMS | Twilio | OTP, order alerts |
| Email | SendGrid / Nodemailer | Transactional emails |
| Shipping | Shiprocket / Delhivery | Order dispatch & tracking |
| Maps | Google Maps API | Delivery address picker |
| Push Notifications | Firebase FCM | Mobile/web push alerts |
| Image Storage | Cloudinary / AWS S3 | Product image uploads |
| OAuth | Google / Facebook | Social login |
| Analytics | Google Analytics | User behavior tracking |

---

## 🗄️ Database Schema (Key Tables)

```
Users           → id, name, email, password, role, createdAt
Vendors         → id, userId, shopName, logo, status, commission
Products        → id, vendorId, title, description, price, stock, categoryId
ProductImages   → id, productId, imageUrl
Orders          → id, consumerId, totalAmount, status, createdAt
OrderItems      → id, orderId, productId, vendorId, quantity, price
Cart            → id, consumerId, productId, quantity
Addresses       → id, userId, street, city, state, pincode
Payments        → id, orderId, method, status, transactionId
Shipments       → id, orderId, trackingId, carrier, status
Reviews         → id, productId, consumerId, rating, comment
Notifications   → id, userId, message, isRead, createdAt
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js v18+
- PostgreSQL or MongoDB
- Redis
- Git

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/yourusername/multimart.git
cd multimart

# 2. Install backend dependencies
cd backend
npm install

# 3. Install frontend dependencies
cd ../frontend
npm install

# 4. Setup environment variables
cp .env.example .env
# Fill in all keys (see Environment Variables section)

# 5. Run database migrations
cd ../backend
npx prisma migrate dev

# 6. Start development servers
# Backend
npm run dev

# Frontend (new terminal)
cd ../frontend
npm run dev
```

### Using Docker

```bash
docker-compose up --build
```

---

## 🔐 Environment Variables

Create a `.env` file in `/backend`:

```env
# App
PORT=5000
NODE_ENV=development
JWT_SECRET=your_jwt_secret
JWT_REFRESH_SECRET=your_refresh_secret

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/multimart

# Redis
REDIS_URL=redis://localhost:6379

# Razorpay
RAZORPAY_KEY_ID=your_key_id
RAZORPAY_KEY_SECRET=your_key_secret

# Stripe (alternative)
STRIPE_SECRET_KEY=your_stripe_secret

# Twilio (SMS)
TWILIO_ACCOUNT_SID=your_sid
TWILIO_AUTH_TOKEN=your_token
TWILIO_PHONE_NUMBER=+1234567890

# SendGrid (Email)
SENDGRID_API_KEY=your_sendgrid_key
FROM_EMAIL=noreply@multimart.com

# Cloudinary (Images)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# Firebase (Push Notifications)
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_PRIVATE_KEY=your_private_key
FIREBASE_CLIENT_EMAIL=your_client_email

# Shiprocket (Shipping)
SHIPROCKET_EMAIL=your_email
SHIPROCKET_PASSWORD=your_password

# Google Maps
GOOGLE_MAPS_API_KEY=your_maps_api_key

# AWS S3 (alternative to Cloudinary)
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_BUCKET_NAME=your_bucket_name
AWS_REGION=ap-south-1
```

---

## 📁 Folder Structure

```
multimart/
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── auth.controller.js
│   │   │   ├── product.controller.js
│   │   │   ├── order.controller.js
│   │   │   ├── vendor.controller.js
│   │   │   └── payment.controller.js
│   │   ├── models/
│   │   ├── routes/
│   │   ├── middleware/
│   │   │   ├── auth.middleware.js
│   │   │   └── role.middleware.js
│   │   ├── services/
│   │   │   ├── payment.service.js
│   │   │   ├── shipping.service.js
│   │   │   └── notification.service.js
│   │   ├── utils/
│   │   └── app.js
│   ├── prisma/
│   │   └── schema.prisma
│   ├── .env
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── index.js         (Home)
│   │   │   ├── product/[id].js  (Product Detail)
│   │   │   ├── cart.js
│   │   │   ├── checkout.js
│   │   │   ├── orders.js
│   │   │   ├── vendor/
│   │   │   │   ├── dashboard.js
│   │   │   │   └── products.js
│   │   │   └── admin/
│   │   │       └── dashboard.js
│   │   ├── components/
│   │   ├── redux/
│   │   ├── hooks/
│   │   └── utils/
│   └── package.json
│
├── docker-compose.yml
└── README.md
```

---

## 🗺️ Roadmap

- [x] Project setup & architecture design
- [ ] Authentication system (JWT + OAuth)
- [ ] Vendor registration & approval flow
- [ ] Product CRUD with image upload
- [ ] Consumer browsing & search
- [ ] Cart & checkout system
- [ ] Payment gateway integration
- [ ] Order management system
- [ ] Shipping & tracking integration
- [ ] Review & rating system
- [ ] Admin dashboard
- [ ] Notification system (Email + SMS + Push)
- [ ] Mobile app (React Native)

---

## 📄 License

MIT License — feel free to use and modify for your project.

---

## 🤝 Contributing

Pull requests are welcome! For major changes, please open an issue first.

---

> Built with ❤️ — MultiMart
