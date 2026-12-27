# FITZONE FITNESS CLUB

**Build Your Body. Transform Your Life.**

A modern, full-stack Gym & Fitness Management Platform built using **React, Java 21, Spring Boot, Spring Security, JWT Authentication, and MySQL**.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-a3ff12?style=for-the-badge&logo=vercel)](https://fitzone-fitness-club.vercel.app)
[![Backend API](https://img.shields.io/badge/Backend%20API-Railway-0B0D0E?style=for-the-badge&logo=railway)](https://fitzone-fitness-club-production-4a774071.up.railway.app/api/public/plans)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react)](https://react.dev)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.4.3-6DB33F?style=for-the-badge&logo=springboot)](https://spring.io/projects/spring-boot)
[![Java](https://img.shields.io/badge/Java-21-ED8B00?style=for-the-badge&logo=openjdk)](https://openjdk.org)
[![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1?style=for-the-badge&logo=mysql)](https://www.mysql.com)

---

## 🚀 Live Links

| Service | Platform | URL |
|---|---|---|
| Frontend Website | Vercel | [Live Website](https://fitzone-fitness-club.vercel.app) |
| Backend REST API | Railway | [Backend API](https://fitzone-fitness-club-production-4a774071.up.railway.app/api) |
| Public Plans API | Railway | [View API](https://fitzone-fitness-club-production-4a774071.up.railway.app/api/public/plans) |
| GitHub Repository | GitHub | [Source Code](https://github.com/Kamalmishra12/fitzone-fitness-club) |

---

## ✨ Key Features

### 🌐 Public Website
- Premium dark-themed UI with neon green accents.
- Fully responsive design for mobile, tablet, and desktop.
- Attractive landing page with gym statistics.
- About Us page with mission, vision, and gallery.
- Seven workout programs:
  - Weight Loss
  - Muscle Building
  - Strength Training
  - Cardio Training
  - CrossFit
  - Yoga & Flexibility
  - Personal Training
- Membership plans: Basic, Premium, and Elite.
- Monthly, Quarterly, and Yearly pricing.
- Trainer directory with profiles and specializations.
- Interactive BMI Calculator.
- Contact and enquiry form.

### 🔐 Authentication & Member Dashboard
- User Registration and Login.
- JWT-based authentication.
- Forgot Password and Reset Password.
- Member Profile Management.
- BMI and Body Metrics Tracking.
- Membership Booking.
- Membership History.
- Trainer Assignment.
- Workout and Diet Plan Details.
- Booking and Payment Status Tracking.

### 🛠️ Admin Dashboard
- Admin-only protected dashboard.
- Total Members and Active Membership Statistics.
- Revenue Analytics.
- Trainer Management (CRUD).
- Workout Program Management (CRUD).
- Membership Plan Management (CRUD).
- Booking and Payment Management.
- Member Enable/Disable Management.
- Contact Enquiry Management.
- Trainer Booking Enquiry Management.
- Workout and Diet Plan Assignment.

---

## 🧰 Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, Vite 6, JavaScript, React Router DOM, Axios |
| Backend | Java 21, Spring Boot 3.4.3, Spring MVC |
| Security | Spring Security, JWT, BCrypt |
| ORM | Spring Data JPA, Hibernate 6 |
| Database | MySQL 8.0 |
| Build Tool | Maven |
| API Testing | Postman |
| Deployment | Vercel, Railway, Docker |
| Payment Integration | Razorpay-ready integration |

---

## 🏗️ Architecture

```mermaid
flowchart LR
    A[User / Admin] --> B[React + Vite Frontend]
    B -->|Axios + JWT| C[Spring Boot REST API]
    C --> D[Spring Security]
    C --> E[Spring Data JPA]
    E --> F[(MySQL Database)]
    C -.-> G[Razorpay Integration]
```

---

## 🗄️ Database Entities

The application includes the following core entities:

- Roles
- Users
- User Roles
- Trainers
- Workout Programs
- Membership Plans
- Memberships
- Bookings
- Payments
- Contact Enquiries

Database SQL scripts:

- `database/schema.sql`
- `database/seed.sql`

---

## 💳 Payment Integration

The application includes Razorpay-ready payment functionality.

- Razorpay Order Creation.
- HMAC-SHA256 Signature Verification.
- Webhook Signature Verification.
- Payment Status Management.
- Admin Offline Payment Verification.
- Membership Activation after successful payment confirmation.

**Security rule:** Payments are not marked as PAID without valid confirmation.

---

## 📁 Project Structure

```text
fitzone-fitness-club/
│
├── backend/
│   ├── src/main/java/com/fitzone/
│   │   ├── config/
│   │   ├── controller/
│   │   ├── dto/
│   │   ├── entity/
│   │   ├── exception/
│   │   ├── repository/
│   │   ├── security/
│   │   └── service/
│   ├── Dockerfile
│   └── pom.xml
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── database/
│   ├── schema.sql
│   └── seed.sql
│
├── docs/
│   └── API.md
│
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## ⚙️ Environment Variables

Configure the following variables before running the project:

| Variable | Description |
|---|---|
| `DB_URL` | MySQL JDBC Connection URL |
| `DB_USERNAME` | Database Username |
| `DB_PASSWORD` | Database Password |
| `JWT_SECRET` | JWT Secret Key |
| `APP_ENV` | Application Environment |
| `CORS_ALLOWED_ORIGINS` | Allowed Frontend URLs |
| `SEED_ADMIN_EMAIL` | Initial Admin Email |
| `SEED_ADMIN_PASSWORD` | Initial Admin Password |
| `RAZORPAY_KEY_ID` | Razorpay Key ID |
| `RAZORPAY_KEY_SECRET` | Razorpay Secret |
| `RAZORPAY_WEBHOOK_SECRET` | Razorpay Webhook Secret |
| `VITE_API_BASE_URL` | Backend API URL |

**Note:** Never commit actual passwords, API keys, JWT secrets, or database credentials to GitHub.

---

## 💻 Run Locally

### 1. Clone Repository

```bash
git clone https://github.com/Kamalmishra12/fitzone-fitness-club.git
cd fitzone-fitness-club
```

### 2. Start MySQL

```bash
docker compose up -d
```

### 3. Start Backend

```bash
cd backend
```

Configure your database environment variables and run:

```bash
mvn spring-boot:run
```

Backend runs at:

```text
http://localhost:8080/api
```

### 4. Start Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at:

```text
http://localhost:5173
```

---

## 🔗 API Documentation

Detailed API documentation is available in:

`docs/API.md`

Main API modules:

| API Endpoint | Functionality |
|---|---|
| `/api/auth/**` | Registration, Login, Password Reset |
| `/api/public/**` | Programs, Trainers, Plans, BMI |
| `/api/member/**` | Profile, Membership, Bookings |
| `/api/payments/razorpay/**` | Payment Integration |
| `/api/admin/**` | Admin Dashboard and CRUD |

---

## 🔒 Security Features

- JWT Authentication.
- Spring Security Authorization.
- Role-Based Access Control.
- BCrypt Password Encryption.
- Stateless Authentication.
- CORS Configuration.
- Server-Side Input Validation.
- Environment-Based Credentials.
- Secure Payment Verification.

---

## 👨‍💻 Author

**Kamal Mishra**

- GitHub: [Kamalmishra12](https://github.com/Kamalmishra12)
- Project Repository: [FITZONE FITNESS CLUB](https://github.com/Kamalmishra12/fitzone-fitness-club)
- Live Website: [FITZONE FITNESS CLUB](https://fitzone-fitness-club.vercel.app)

---
