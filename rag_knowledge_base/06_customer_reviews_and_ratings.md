# OWEL — Patron Reviews & Rating System

## 1. Rating Standards & Scale
* **Scale**: Star ratings range from **0.0 to 5.0 stars**.
* **Unreviewed Items**: Newly introduced products start with **0 reviews and 0.0 average score** until verified patrons submit feedback.
* **Automatic Recalculation**: Whenever a review is created, updated, or removed, the product's `ratingAverage` (rounded to one decimal place) and `ratingCount` recalculate instantaneously in MongoDB.

---

## 2. Review Submission Rules
* Only authenticated, logged-in patrons can submit reviews.
* Each registered customer can post **one verified review per product**.
* Reviews consist of a star score (0 to 5) and an optional written overview covering build quality, acoustics, design, and longevity.

---

## 3. Review Management & Moderation
* **Author Privileges**: Customers can edit or delete their own review at any time.
* **Administrator Privileges**: Store administrators have supervisory authority to remove inappropriate or defamatory content to preserve community integrity.
