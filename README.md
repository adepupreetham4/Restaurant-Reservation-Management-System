# 🍽️ Gilded Fork — Restaurant Reservation Management System

A full-stack restaurant reservation system supporting customer and admin roles, built with React, Node.js, Express, and MongoDB.

---

## 📋 Table of Contents
- [Setup Instructions](#setup-instructions)
- [Demo Credentials](#demo-credentials)
- [Assumptions](#assumptions)
- [Reservation & Availability Logic](#reservation--availability-logic)
- [Role-Based Access Control](#role-based-access-control)
- [Known Limitations](#known-limitations)
- [Areas for Improvement](#areas-for-improvement)

---

## Setup Instructions

### Prerequisites
- Node.js v18+
- MongoDB running locally (`mongod`) at `mongodb://127.0.0.1:27017`

### Backend
```bash
cd backend
npm install
npm start
```
The backend will auto-seed 6 default tables and an admin user on first run.

**Environment Configuration** (`backend/.env`):
```
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/restaurant-reservation
JWT_SECRET=super_secret_jwt_key_restaurant_system_2026
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```
Access the app at: **http://localhost:3000**

---

## Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@restaurant.com` | `adminpassword123` |
| Customer | Register at `/register` | (choose your own) |

---

## Assumptions

1. **Single restaurant** — the system manages one restaurant only.
2. **Fixed time slots** — 5 fixed two-hour dining slots (12 PM – 10 PM). No custom times.
3. **Table auto-assignment** — the system auto-assigns the smallest-capacity available table that fits the guest count. Customers don't manually pick tables.
4. **Date format** — YYYY-MM-DD strings are used for dates; no timezone handling.
5. **No payment or notifications** — out of scope per requirements.
6. **Admin registration** — users may self-register as admin (role selector on Register page). In production, this would be restricted to seeding only.

---

## Reservation & Availability Logic

When a customer books a table:

1. **Input validation** — date, time slot, and guest count are required, and date must not be in the past.
2. **Active table retrieval** — only tables marked `isActive: true` are eligible for booking.
3. **Booked table lookup** — all `confirmed` reservations for the same `date+timeSlot` are fetched.
4. **Filtering** — available tables are those NOT already booked AND with `capacity >= guests`.
5. **Best-fit assignment** — among eligible tables, the one with the **smallest** capacity is chosen (preserves larger tables for bigger parties).
6. **Conflict** — if no eligible table exists, the API returns `409 Conflict` with a clear error message.

Admin updates use the same capacity and double-booking checks — a new slot assignment for an admin-modified reservation is rejected if the target table is already booked.

---

## Role-Based Access Control

### JWT-Based Auth
- On login/register, a **30-day JWT** token is issued and stored in `localStorage`.
- Every protected API call sends the token in the `Authorization: Bearer <token>` header.

### Roles

| Action | Customer | Admin |
|--------|----------|-------|
| Register / Login | ✅ | ✅ |
| View own reservations | ✅ | – |
| Create a reservation | ✅ | ✅ |
| Cancel own reservation | ✅ | – |
| View ALL reservations | ❌ | ✅ |
| Filter reservations by date | ❌ | ✅ |
| Cancel any reservation | ❌ | ✅ |
| Update any reservation | ❌ | ✅ |
| Add / remove / toggle tables | ❌ | ✅ |

### Route Protection
- Backend: `protect` middleware validates JWT; `authorize('admin')` middleware checks role.
- Frontend: `ProtectedRoute` component redirects the wrong role to the correct dashboard.

---

## Known Limitations

1. No real-time updates — the page must be refreshed or the action repeated to see changes from other sessions.
2. No email confirmation — reservations are confirmed in-app only.
3. Admin self-registration is open, which would need to be locked down in production.
4. No pagination — long reservation lists are rendered in full.
5. Time slots are fixed (5 options); no custom time booking.
6. No table availability preview before booking — the error message is shown after the submit attempt.

---

## Areas for Improvement

| Area | Improvement |
|------|-------------|
| Real-time | WebSocket updates for live table status and booking notifications |
| Email | Booking confirmation & reminder emails via nodemailer / SendGrid |
| Availability Preview | Show which time slots are still open before the user clicks submit |
| Pagination | Paginate reservation logs for large datasets |
| Deployment | Dockerize + CI/CD pipelines for Render/Railway |
| Tests | Comprehensive unit tests with Jest + Supertest |
| Theming | Configurable restaurant branding (logo, colors, name) |
