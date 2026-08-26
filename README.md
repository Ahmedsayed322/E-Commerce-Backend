# OWEL — Luxury E-Commerce Backend (NestJS, MongoDB & S3)

An enterprise-grade RESTful API backend engineered for the **OWEL** luxury lifestyle and electronics e-commerce platform. Built with **NestJS**, **Mongoose (MongoDB)**, **AWS S3 Cloud Storage**, **Paymob Payment Gateway**, and **Redis**.

---

## 🏛️ Architectural Highlights & Features

<<<<<<< HEAD
- **Modular Clean Architecture**: Domain-driven modules (`Auth`, `User`, `Products`, `Category`, `Brands`, `Cart`, `Wishlist`, `Coupon`, `Order`, `Review`).
- **Repository Pattern**: Extends a generic `BaseRepository<T>` for query abstraction, filtering, sorting, pagination, and paranoid soft deletion.
- **Authentication & RBAC**: JWT Access & Refresh Token architecture with Role-Based Access Control (`admin`, `user`).
- **Payment Processing**: Integrated with **Paymob Gateway** (3D Secure verification, callback signatures, and transaction webhooks).
- **Paranoid Soft Deletion**: Models support non-destructive deletion with paranoid query hooks and restoration support.
- **Dynamic Rating Computation**: Automated recalculation of product average rating (`0.0` to `5.0`) and total verified reviews on review mutations.
- **S3 Media Storage**: Multi-image product uploads supporting 1:1 main cover and up to 6 gallery sub-images.
=======
* **Authentication & Authorization**: Dual-prefix JWT auth (`user` and `admin`) with custom decorators and role-based guards.
* **Product Catalog**: Paginated product listings, keyword search, category & brand filtering, and support for main/sub-image file updates.
* **Shopping Cart & Wishlist**: Real-time cart calculations, stock validations, and wishlist tracking.
* **Atomic Order Management**: Database transactions (using Mongoose Session Sessions) to ensure orders are created atomically and stock counts are decremented reliably.
* **Coupon System**: Discount code validations and double-use prevention logs.
* **Payment Gateway Integration**: Full integration with **PayMob** for processing card payments (intentions, webhooks with secure HMAC-SHA512 verification, and transaction refunds).
* **Cloud File Storage**: Custom `multer` configurations with **AWS S3** client integration for cloud-based asset uploading.
>>>>>>> 6c0701372f393149c1ce83d95432fcaee433379b

---

## 🛠️ Tech Stack & Dependencies

- **Runtime**: Node.js & TypeScript
- **Framework**: [NestJS](https://nestjs.com/)
- **Database**: [MongoDB](https://www.mongodb.com/) via Mongoose
- **Caching & Rate Limiting**: [Redis](https://redis.io/) (Upstash)
- **Object Storage**: AWS S3 (`@aws-sdk/client-s3`)
- **Payments**: Paymob Payment Gateway
- **Validation**: `class-validator` & `class-transformer`

---

## 📂 Project Structure

```
├── src/
│   ├── common/             # Interceptors, guards, decorators, pipes, S3 service
│   ├── DB/                 # Mongoose schemas, models, and database seeds
│   │   ├── models/         # User, Product, Category, Brand, Cart, Wishlist, Order, Review, Coupon
│   │   └── seeds/          # Comprehensive luxury catalog seeder
│   ├── modules/            # Feature modules
│   │   ├── auth/           # Authentication endpoints & JWT issuance
│   │   ├── brands/         # Brand catalog management
│   │   ├── category/       # Category taxonomy
│   │   ├── products/       # Dual-endpoint product specifications & media upload
│   │   ├── cart/           # User bag management & price computations
│   │   ├── wishlist/       # Saved items
│   │   ├── coupon/         # Promo coupons with single-use verification
│   │   ├── order/          # Order placement, status tracking & Paymob checkout
│   │   ├── review/         # Patron ratings and reviews (0.0 to 5.0)
│   │   └── user/           # User profiles and roles
│   ├── repositories/       # Generic & specialized MongoDB repositories
│   ├── app.module.ts       # Root module configuration
│   └── main.ts             # Application entrypoint & global validation pipes
```

---

## ⚙️ Environment Variables Configuration

Create a `.env.development` or `.env.production` file in the root directory:

```env
PORT=3000
DB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/owel_db
JWT_ACCESS_SECRET=your_jwt_access_secret_key
JWT_REFRESH_SECRET=your_jwt_refresh_secret_key
ACCESS_TOKEN_EXPIRES_IN=1h
REFRESH_TOKEN_EXPIRES_IN=7d

# AWS S3 Storage
AWS_REGION=eu-central-1
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
AWS_BUCKET_NAME=your_s3_bucket_name

# Redis Cache
UPSTASH_REDIS_URL=redis://default:<password>@<host>:<port>

# Paymob Gateway
PAYMOB_API_KEY=your_paymob_api_key
PAYMOB_INTEGRATION_ID=your_integration_id
PAYMOB_IFRAME_ID=your_iframe_id
PAYMOB_HMAC=your_hmac_secret
```

---

## 🚀 Getting Started

### 1. Installation
```bash
npm install
```

### 2. Database Seeding (Optional)
Populates the database with luxury electronics, audio pieces, brands, categories, and promo coupons:
```bash
npm run seed
```
* **Demo Admin**: `admin@ecommerce.com` / `Admin@123456`
* **Demo Customer**: `user@ecommerce.com` / `User@123456`

### 3. Running the Server
```bash
# Development Mode
npm run start:dev

# Production Build & Start
npm run build
npm run start:prod
```

---

## 📖 Key API Endpoints Reference

| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/user/signup` | Register new user account | Public |
| `POST` | `/api/user/signin` | Sign in & receive JWT tokens | Public |
| `GET` | `/api/user/profile` | Get authenticated profile | Authenticated |
| `GET` | `/api/products` | Paginated catalog with search/filter | Public |
| `GET` | `/api/products/:id` | Get product details by ID | Public |
| `POST` | `/api/products` | Create product with cover & sub-images | Admin |
| `PATCH` | `/api/products/:id` | Update product text metadata (JSON) | Admin |
| `PATCH` | `/api/products/:id/images` | Update cover & gallery images (FormData)| Admin |
| `GET` | `/api/cart` | Get current user's shopping bag | Authenticated |
| `POST` | `/api/cart/add` | Add product to bag with quantity | Authenticated |
| `GET` | `/api/coupon/check/:code` | Validate coupon & check single-use rule | Authenticated |
| `POST` | `/api/order` | Place order (COD or Card) | Authenticated |
| `POST` | `/api/order/pay/:id` | Generate Paymob payment token & URL | Authenticated |
| `PATCH` | `/api/order/:id/status` | Update fulfillment / payment status | Admin |
| `POST` | `/api/review` | Submit verified review & rating (0–5) | Authenticated |
| `GET` | `/api/review/product/:id`| Retrieve reviews for a product | Public |
