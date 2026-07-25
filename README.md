# E-Commerce Backend API

A production-ready, highly structured RESTful E-Commerce Backend built using **TypeScript** and **NestJS (v11)**. This API supports advanced authentication, product inventory management, carts, wishlists, coupons, order placement with atomic transactional checks, and third-party integrations such as **AWS S3** and **PayMob Payment Gateway**.

---

## 🚀 Key Features

* **Authentication & Authorization**: Dual-prefix JWT auth (`user` and `admin`) with custom decorators and role-based guards.
* **Product Catalog**: Paginated product listings, keyword search, category & brand filtering, and support for main/sub-image file updates.
* **Shopping Cart & Wishlist**: Real-time cart calculations, stock validations, and wishlist tracking.
* **Atomic Order Management**: Database transactions (using Mongoose Session Sessions) to ensure orders are created atomically and stock counts are decremented reliably.
* **Coupon System**: Discount code validations and double-use prevention logs.
* **Payment Gateway Integration**: Full integration with **PayMob** for processing card payments (intentions, webhooks with secure HMAC-SHA512 verification, and transaction refunds).
* **Cloud File Storage**: Custom `multer` configurations with **AWS S3** client integration for cloud-based asset uploading.
* **Caching & Web Sockets**: Pre-configured **Redis** client for caching and session state tracking (socket and FCM token mappings).

---

## 🛠️ Tech Stack

* **Backend**: NestJS, Express, TypeScript
* **Database**: MongoDB with Mongoose ODM
* **Caching & Store**: Redis
* **Storage**: AWS S3 SDK (v3)
* **Payment**: PayMob API
* **Security & Utility**: JSON Web Tokens (JWT), Bcrypt, CryptoJS, Class Validator, Zod

---

## 📂 Project Structure

```
src/
├── DB/
│   └── models/          # Mongoose schemas (User, Product, Cart, Order, etc.)
├── common/
│   ├── Guards/          # Authentication & Authorization Guards
│   ├── decorators/      # Custom Auth and User Param Decorators
│   ├── enum/            # System-wide Enums (Roles, Prefixes, Order Statuses)
│   ├── interceptors/    # Global HTTP Response Formatting Interceptors
│   ├── pipes/           # MongoDB ObjectId validation pipes
│   └── service/         # Services for S3, Redis, SMTP, and PayMob payments
├── modules/
│   ├── user/            # User signup, signin, and profile operations
│   ├── products/        # Product catalog and file management
│   ├── cart/            # Cart adjustments and quantity validations
│   ├── wishlist/        # User-specific wishlist toggling
│   ├── coupon/          # Coupon codes CRUD and checking
│   └── order/           # Order processing, webhooks, and refunds
├── repositories/        # Repository Pattern layer decoupling service logic from ODM
└── main.ts              # Entry point bootstrap configuring validation pipes
```

---

## ⚙️ Environment Configuration

Create a `.env.development` or `.env.production` file in the root directory:

```ini
PORT=3000
WHITE_LIST=http://localhost:4200,http://127.0.0.1:5500

# Databases
DB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/dbname
UPSTASH_REDIS_URL=rediss://<username>:<password>@redis-server.io:6379

# JWT Secrets
JWT_ACCESS_KEY=your_user_access_token_secret
JWT_REFRESH_KEY=your_user_refresh_token_secret
JWT_ACCESS_TOKEN_ADMIN=your_admin_access_token_secret
JWT_REFRESH_TOKEN_ADMIN=your_admin_refresh_token_secret

# Encryption
ENCRYPT_PASSWORD=your_field_encryption_key

# AWS S3 Cloud Storage
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
AWS_REGION=us-east-1
AWS_BUCKET_NAME=your_s3_bucket_name

# PayMob Payments
SK_KEY=your_paymob_secret_key
PK_KEY=your_paymob_public_key
PAYMOB_INTEGRATION_ID=your_paymob_integration_id
HMAC=your_paymob_webhook_hmac_secret
```

---

## 🏎️ Running the Project

### Installation

```bash
npm install
```

### Run Commands

```bash
# Development (with watch mode)
npm run start:dev

# Production Build
npm run build

# Start Production Server
npm run start:prod
```

### Running Tests

```bash
# Unit Tests
npm run test

# E2E Tests
npm run test:e2e
```

---

## 🔑 Authentication Architecture

Endpoints are protected by custom decorators. For example:

```typescript
@Get('profile')
@Auth([RoleEnum.user], TokenEnum.access)
async getMyProfile(@User() user: UserDocument) {
  // Access key is chosen dynamically based on token prefix (e.g. user or admin)
}
```

* **Access prefix**: Include prefix `user <token>` or `admin <token>` in the `Authorization` request header.
