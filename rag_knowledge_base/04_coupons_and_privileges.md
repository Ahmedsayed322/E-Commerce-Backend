# OWEL — Privilege Discount Coupons & Promotion Policy

## 1. How Coupons Work
* Discount coupons offer a percentage reduction (e.g., 10%, 20%, 50%) on the total merchandise subtotal.
* Common active codes:
  - `OWEL20`: 20% OFF on select seasonal curated collections.
  - `SUPER50`: 50% Exclusive Privilege discount.
  - `WELCOME10`: 10% Welcome gift for new registered patrons.

---

## 2. Coupon Validation Rules & Single-Use Policy
* **Account-Bound Single Use**: Every coupon can only be used **once per registered user account**.
* **Real-Time Usage Check**: When clicking **"Apply"** in the shopping bag or checkout, OWEL queries the server to ensure:
  1. The coupon code exists and is active.
  2. Today's date is within `startDate` and `endDate`.
  3. The requesting patron has not previously redeemed this specific coupon in a completed order.
* **Error Messages**:
  - *"Invalid coupon code"*: The code was mistyped or does not exist.
  - *"Coupon has expired"*: The promotion period has ended.
  - *"Coupon has already been used by your account"*: The logged-in customer has already enjoyed this offer previously.

---

## 3. Applying Coupons
* Patrons can apply a coupon in the **Shopping Bag Drawer** (`cartStore.applyCoupon`) or during the final **Checkout Summary**.
* If an applied coupon is no longer desired, patrons can click **"Remove"** at any time before confirming payment.
