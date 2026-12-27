# FITZONE FITNESS CLUB — REST API Documentation

Base URL: `http://localhost:8080/api`

Authentication uses Bearer JWT tokens in the `Authorization` header:
```
Authorization: Bearer <jwt_token>
```

---

## 1. Authentication (`/api/auth`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | Public | Register a new member account (`ROLE_USER`). Returns JWT + user profile. |
| POST | `/api/auth/login` | Public | Authenticate with email & password. Returns JWT + user profile. |
| POST | `/api/auth/forgot-password` | Public | Issue a 30-minute password reset code. |
| POST | `/api/auth/reset-password` | Public | Reset password using valid reset code. |
| GET | `/api/auth/me` | Authenticated | Get currently logged-in user profile and roles. |

---

## 2. Public Catalog (`/api/public`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/public/home` | Public | Landing page bundle: stats, featured programs, featured trainers, active plans. |
| GET | `/api/public/programs` | Public | List active workout programs. Query params: `category`, `difficulty`, `search`. |
| GET | `/api/public/programs/{slug}` | Public | Fetch single workout program details. |
| GET | `/api/public/trainers` | Public | List available trainers. Query param: `featured=true`. |
| GET | `/api/public/trainers/{id}` | Public | Fetch trainer profile by ID. |
| GET | `/api/public/plans` | Public | List active membership plans ordered by `displayOrder`. |
| POST | `/api/public/bmi` | Public | Calculate BMI score, category, and recommendation. Body: `{ heightCm, weightKg }`. |
| POST | `/api/public/enquiries` | Public | Submit contact form or trainer booking enquiry. |

---

## 3. Member Portal (`/api/member`)

Requires `ROLE_USER` or `ROLE_ADMIN`.

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/member/profile` | Fetch member profile and body metrics. |
| PUT | `/api/member/profile` | Update name, phone, gender, age, heightCm, weightKg, fitnessGoal. |
| GET | `/api/member/memberships` | List membership history, status, trainer, workout & diet plan details. |
| GET | `/api/member/bookings` | List membership applications with booking and payment statuses. |
| POST | `/api/member/bookings` | Create a new membership booking. Payment starts as `AWAITING_PROVIDER_CONFIRMATION`. |
| POST | `/api/member/bookings/{id}/cancel` | Cancel own pending booking before payment confirmation. |
| GET | `/api/member/enquiries` | List enquiries submitted using the member's email. |

---

## 4. Payments — Razorpay Ready (`/api/payments/razorpay`)

> **Important:** Payments are **never** marked `PAID` unless confirmed by Razorpay HMAC-SHA256 verification, webhook confirmation, or explicit offline front-desk admin verification.

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/payments/razorpay/status` | Authenticated | Check if Razorpay gateway keys are configured on the server. |
| POST | `/api/payments/razorpay/create-order` | Authenticated | Create a Razorpay order (when configured) or return `gatewayConfigured: false` keeping `AWAITING_PROVIDER_CONFIRMATION`. |
| POST | `/api/payments/razorpay/verify` | Authenticated | Verify `order_id\|payment_id` HMAC-SHA256 signature with `RAZORPAY_KEY_SECRET`. Marks `PAID` & activates membership only on valid signature. |
| POST | `/api/payments/razorpay/webhook` | Webhook HMAC | Verifies `X-Razorpay-Signature` header using `RAZORPAY_WEBHOOK_SECRET` and processes `payment.captured` / `payment.failed`. |

---

## 5. Admin Dashboard (`/api/admin`)

Requires `ROLE_ADMIN`.

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/dashboard` | KPI counts, confirmed revenue, pending volume, and 6-month revenue overview. |
| GET | `/api/admin/users` | List all registered users. |
| PATCH | `/api/admin/users/{id}/status` | Enable/disable user account. |
| DELETE | `/api/admin/users/{id}` | Delete user account. |
| GET / POST | `/api/admin/trainers` | List or create trainer profile. |
| PUT / DELETE | `/api/admin/trainers/{id}` | Update or delete trainer profile. |
| GET / POST | `/api/admin/programs` | List or create workout program. |
| PUT / DELETE | `/api/admin/programs/{id}` | Update or delete workout program. |
| GET / POST | `/api/admin/plans` | List or create membership plan. |
| PUT / DELETE | `/api/admin/plans/{id}` | Edit configurable monthly/quarterly/yearly prices & features, or delete plan. |
| GET | `/api/admin/bookings` | List all membership bookings and payment statuses. |
| PATCH | `/api/admin/bookings/{id}/status` | Update booking status, payment status (e.g., offline desk verification), trainer, workout & diet plan. |
| GET | `/api/admin/memberships` | List all memberships. |
| PUT | `/api/admin/memberships/{id}` | Update membership status, trainer, workout plan, or diet plan. |
| GET | `/api/admin/enquiries` | List all contact & trainer booking enquiries. |
| PATCH | `/api/admin/enquiries/{id}` | Update enquiry status (`NEW`, `IN_PROGRESS`, `RESOLVED`) and admin notes. |

---

## 6. Error Response Format

```json
{
  "timestamp": "2026-12-26T14:00:00Z",
  "status": 400,
  "error": "Bad Request",
  "message": "Human-readable validation or business rule error.",
  "fieldErrors": {
    "email": "Please provide a valid email address."
  }
}
```
