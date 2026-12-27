# FITZONE FITNESS CLUB — Full-Stack Web Application

A modern, dark-themed, responsive gym and fitness platform built with **React + Vite**, **Spring Boot 3 (Java 21)**, **Spring Security + JWT**, and **MySQL 8.0**.

---

## Folder Structure

```text
fitzone-fitness-club/
├── backend/
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/fitzone/
│       │   ├── FitzoneApplication.java
│       │   ├── config/
│       │   │   └── DataSeeder.java
│       │   ├── controller/
│       │   │   ├── AdminController.java
│       │   │   ├── AuthController.java
│       │   │   ├── MemberController.java
│       │   │   ├── PaymentController.java
│       │   │   └── PublicController.java
│       │   ├── dto/
│       │   │   ├── AdminDtos.java
│       │   │   ├── AuthDtos.java
│       │   │   ├── BookingDtos.java
│       │   │   └── CatalogDtos.java
│       │   ├── entity/
│       │   │   ├── Booking.java
│       │   │   ├── ContactEnquiry.java
│       │   │   ├── Enums.java
│       │   │   ├── Membership.java
│       │   │   ├── MembershipPlan.java
│       │   │   ├── Payment.java
│       │   │   ├── Role.java
│       │   │   ├── Trainer.java
│       │   │   ├── User.java
│       │   │   └── WorkoutProgram.java
│       │   ├── exception/
│       │   │   ├── BadRequestException.java
│       │   │   ├── GlobalExceptionHandler.java
│       │   │   └── ResourceNotFoundException.java
│       │   ├── repository/
│       │   │   └── *Repository.java (9 repositories)
│       │   ├── security/
│       │   │   ├── CustomUserDetailsService.java
│       │   │   ├── JwtAuthFilter.java
│       │   │   ├── JwtService.java
│       │   │   └── SecurityConfig.java
│       │   └── service/
│       │       ├── AdminService.java
│       │       ├── AuthService.java
│       │       ├── BookingPaymentService.java
│       │       ├── CatalogService.java
│       │       └── DtoMapper.java
│       └── resources/
│           └── application.properties
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── public/images/              # 13 custom dark-mode gym & trainer visuals
│   └── src/
│       ├── api/client.js           # Axios instance with JWT interceptor
│       ├── components/
│       │   ├── AdminEntityModal.jsx
│       │   ├── Footer.jsx
│       │   ├── LoadingState.jsx
│       │   ├── Navbar.jsx
│       │   ├── PricingSection.jsx
│       │   ├── ProgramCard.jsx
│       │   ├── ProtectedRoute.jsx
│       │   ├── ScrollReveal.jsx
│       │   ├── TrainerBookingModal.jsx
│       │   └── TrainerCard.jsx
│       ├── context/
│       │   ├── AuthContext.jsx
│       │   └── ToastContext.jsx
│       ├── pages/
│       │   ├── AboutPage.jsx
│       │   ├── AdminDashboardPage.jsx
│       │   ├── BmiPage.jsx
│       │   ├── ContactPage.jsx
│       │   ├── ForgotPasswordPage.jsx
│       │   ├── HomePage.jsx
│       │   ├── LoginPage.jsx
│       │   ├── MemberDashboardPage.jsx
│       │   ├── PlansPage.jsx
│       │   ├── ProgramsPage.jsx
│       │   ├── RegisterPage.jsx
│       │   └── TrainersPage.jsx
│       ├── utils/format.js
│       ├── App.jsx
│       ├── index.css               # Design token system (obsidian/charcoal/neon green)
│       └── main.jsx
├── database/
│   ├── schema.sql                  # MySQL 8.0 DDL schema (all 9 entities + join table)
│   └── seed.sql                    # Non-credential reference catalog seed data
├── docs/
│   └── API.md                      # Complete REST API documentation
├── docker-compose.yml              # Local MySQL 8.0 container setup
└── .env.example                    # Environment variable template
```

> **Styling note:** Built with a dedicated tokenized Vanilla CSS design system (`frontend/src/index.css`) rather than Tailwind CSS or Material UI for crisp dark-mode surface depth, micro-animations, and zero CSS framework bloat.

---

## Prerequisites

- **Java 21** (OpenJDK 21+)
- **Maven 3.9+**
- **Node.js 20+** and **npm**
- **MySQL 8.0** (local install or Docker)

---

## Quick Start

### 1. Start MySQL 8.0

Using Docker Compose:
```bash
docker compose up -d
```

Or import manually into your local MySQL server:
```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed.sql
```

### 2. Configure Environment Variables

Copy `.env.example` and supply your own values:
```bash
cp .env.example .env
```

Key variables:
- `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` — MySQL connection
- `JWT_SECRET` — Base64-encoded 256-bit+ signing key (if omitted locally, an ephemeral key is generated at startup)
- `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` — optional demo admin account seeded on first boot
- `SEED_MEMBER_EMAIL` / `SEED_MEMBER_PASSWORD` — optional demo member account with sample history
- `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` / `RAZORPAY_WEBHOOK_SECRET` — leave blank until ready to enable Razorpay Checkout

### 3. Run the Spring Boot Backend

```bash
cd backend
export DB_URL="jdbc:mysql://localhost:3306/fitzone_db?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
export DB_USERNAME="root"
export DB_PASSWORD=""
export SEED_ADMIN_EMAIL="admin@fitzoneclub.in"
export SEED_ADMIN_PASSWORD="<choose-a-strong-password>"
export SEED_MEMBER_EMAIL="rohan@fitzoneclub.in"
export SEED_MEMBER_PASSWORD="<choose-a-strong-password>"
mvn spring-boot:run
```

Backend API runs at `http://localhost:8080/api`.

### 4. Run the React Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173` (proxying `/api` to `http://localhost:8080`).

---

## Razorpay Payment Confirmation Architecture

- When a member submits a booking (`POST /api/member/bookings`), the payment record is created with status `AWAITING_PROVIDER_CONFIRMATION` and booking status `PENDING`.
- **No payment is ever marked `PAID` without confirmation** via:
  1. `POST /api/payments/razorpay/verify` (HMAC-SHA256 verification of `order_id|payment_id` against `RAZORPAY_KEY_SECRET`),
  2. `POST /api/payments/razorpay/webhook` (`X-Razorpay-Signature` verified against `RAZORPAY_WEBHOOK_SECRET`), or
  3. Explicit admin verification at the reception desk via `PATCH /api/admin/bookings/{id}/status`.

---

## Key Documentation

- REST API Reference: [docs/API.md](./docs/API.md)
- Database Schema: [database/schema.sql](./database/schema.sql)
- Catalog Seed Script: [database/seed.sql](./database/seed.sql)
