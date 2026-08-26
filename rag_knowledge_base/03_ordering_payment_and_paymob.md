# OWEL — Ordering Process, Payment Methods & Paymob Integration

## 1. How to Place an Order
1. Browse the collection and select desired pieces with preferred quantity.
2. Click **"Add to Shopping Bag"** or **"Instant Checkout"**.
3. In the checkout flow:
   - Provide recipient details: Full Name, Active Phone Number, and Street Delivery Address.
   - Apply any available **Privilege Discount Coupon**.
   - Select Preferred Payment Method (**Card Payment via Paymob** or **Cash on Delivery**).
4. Review order breakdown (Subtotal, Coupon Discount, Complimentary Express Delivery, Total Amount) and confirm order.

---

## 2. Supported Payment Methods
1. **Online Credit / Debit Card (via Paymob Gateway)**:
   - Secured with 3D Secure verification and HMAC cryptographic signatures.
   - Redirects to the official Paymob secure gateway for instant processing.
   - Supports Visa, MasterCard, Meeza, and international luxury cards.
   - Order payment status becomes `PAID` immediately upon webhook confirmation.
2. **Cash On Delivery (COD)**:
   - Pay upon receipt of your package.
   - Payment status remains `UNPAID` until delivered and collected by the courier.

---

## 3. Order Status Lifecycle & Tracking
* **Pending (`pending`)**: The order has been recorded and is currently being prepared at our fulfillment center.
* **In Transit (`shipping`)**: Dispatched with our express courier service.
* **Delivered (`DELIVERED`)**: Safely delivered to the patron's address.
* **Cancelled (`cancelled`)**: Order cancelled prior to dispatch or upon mutual customer agreement.

Patrons can track their active orders and view official purchase receipts under **"My Orders & Receipts"** in their profile.
