# Finance Dashboard Backend

A role-based finance data management backend built with **Node.js**, **Express**, and **SQLite** — designed for clarity, correctness, and real-world backend structure.

[![Node.js](https://img.shields.io/badge/Node.js-18%2B-brightgreen)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.x-blue)](https://expressjs.com/)
[![SQLite](https://img.shields.io/badge/SQLite-WAL%20Mode-orange)](https://www.sqlite.org/)
[![License](https://img.shields.io/badge/License-ISC-lightgrey)](LICENSE)

---

## Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [NPM Scripts](#npm-scripts)
- [Environment Variables](#environment-variables)
- [Roles & Permissions](#roles--permissions)
- [API Reference](#api-reference)
- [Error Handling](#error-handling)
- [Assumptions](#assumptions)
- [Tradeoffs](#tradeoffs)

---

## Overview

This backend powers a finance dashboard where users with different roles — **Viewer**, **Analyst**, and **Admin** — interact with financial records based on their access level.

**What it does:**

- JWT-based authentication with bcrypt password hashing
- Role-based access control enforced at the middleware layer
- Full CRUD on financial records with soft delete and audit timestamps
- Filtering, search, and pagination on record listings
- Dashboard analytics: summaries, category breakdowns, monthly trends, recent activity
- Rate limiting, request logging, and Swagger UI documentation
- Seed script and automated integration test runner included

---

## Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| Runtime | Node.js 18+ | JavaScript server environment |
| Framework | Express.js 4.x | HTTP server and routing |
| Database | SQLite via `better-sqlite3` | File-based persistence, WAL mode |
| Auth | `jsonwebtoken` + `bcryptjs` | Token signing and password hashing |
| Validation | Zod v4 | Schema-based request body parsing |
| API Docs | `swagger-ui-express` + `swagger-jsdoc` | OpenAPI 3.0 interactive docs |
| Rate Limiting | `express-rate-limit` | 200 req/15 min per IP |
| Logging | `morgan` | HTTP request logging in dev |
| Dev Server | `nodemon` | Auto-restart on file changes |

---

## Project Structure

```
finance-backend/
│
├── src/
│   ├── config/
│   │   ├── db.js                 # SQLite singleton — WAL mode, FK enforcement, schema init
│   │   └── swagger.js            # OpenAPI 3.0 spec configuration
│   │
│   ├── middleware/
│   │   ├── auth.js               # JWT verification → attaches req.user
│   │   ├── rbac.js               # allowRoles() factory for route-level role enforcement
│   │   └── errorHandler.js       # Global error boundary — Zod, AppError, SQLite, fallback
│   │
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── auth.routes.js
│   │   │   ├── auth.controller.js
│   │   │   └── auth.service.js   # Register (auto-admin), login, JWT signing
│   │   ├── users/
│   │   │   ├── users.routes.js
│   │   │   ├── users.controller.js
│   │   │   └── users.service.js  # User management with self-action protection
│   │   ├── records/
│   │   │   ├── records.routes.js
│   │   │   ├── records.controller.js
│   │   │   └── records.service.js # CRUD, dynamic WHERE builder, soft delete
│   │   └── dashboard/
│   │       ├── dashboard.routes.js
│   │       ├── dashboard.controller.js
│   │       └── dashboard.service.js # SQL aggregations: summary, trends, categories
│   │
│   ├── utils/
│   │   ├── AppError.js           # Custom error class with HTTP status code
│   │   ├── response.js           # sendSuccess / sendError response helpers
│   │   └── validators.js         # All Zod schemas + validateBody() middleware factory
│   │
│   ├── seed.js                   # Seeds 3 users (one per role) + 20 financial records
│   └── app.js                    # Express app — middleware chain, routes, server start
│
├── test-api.js                   # Automated CLI integration test suite (50+ checks)
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

## Getting Started

### Prerequisites

- **Node.js 18+** — check with `node --version`
- **npm** — check with `npm --version`

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/rupanshsoni/Finance-Backend.git
cd Finance-Backend

# 2. Install dependencies
npm install

# 3. Set up environment
cp .env.example .env
# Edit .env with your JWT_SECRET (see Environment Variables section)

# 4. Start the server
npm run dev
```

Server → `http://localhost:3000`  
Swagger UI → `http://localhost:3000/api-docs`  
Health check → `http://localhost:3000/health`

---

## NPM Scripts

| Script | Command | Description |
|---|---|---|
| `npm start` | `node src/app.js` | Production server |
| `npm run dev` | `nodemon src/app.js` | Development with auto-reload |
| `npm run seed` | `node src/seed.js` | **Destructive** — resets DB and inserts demo data |
| `npm run test:api` | `node test-api.js` | Runs 50+ automated integration checks |

### Quickstart with Seed Data

The fastest way to explore the API is to seed the database, which creates three ready-to-use accounts:

```bash
npm run seed
```

| Email | Password | Role |
|---|---|---|
| `admin@example.com` | `admin123` | Admin |
| `analyst@example.com` | `analyst123` | Analyst |
| `viewer@example.com` | `viewer123` | Viewer |

Then login and copy the token into Swagger UI's **Authorize** dialog.

> **Without seeding:** Register via `POST /api/auth/register` — the first registered user is automatically assigned the `admin` role.

---

## Environment Variables

Create a `.env` file in the project root (use `.env.example` as a template):

```env
PORT=3000
JWT_SECRET=your_long_random_secret_here
JWT_EXPIRES_IN=7d
DB_PATH=./database.db
```

| Variable | Required | Default | Description |
|---|---|---|---|
| `PORT` | No | `3000` | Server port |
| `JWT_SECRET` | **Yes** | — | Secret for signing JWTs. Use 64+ random characters |
| `JWT_EXPIRES_IN` | No | `7d` | Token lifespan (`1h`, `24h`, `7d`, `30d`) |
| `DB_PATH` | No | `./database.db` | SQLite file path |

**Generate a secure secret:**

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

---

## Roles & Permissions

| Action | Viewer | Analyst | Admin |
|---|:---:|:---:|:---:|
| Register / Login | ✅ | ✅ | ✅ |
| View own profile (`/auth/me`) | ✅ | ✅ | ✅ |
| List financial records | ✅ | ✅ | ✅ |
| View single record | ✅ | ✅ | ✅ |
| Create record | ❌ | ❌ | ✅ |
| Update record | ❌ | ❌ | ✅ |
| Delete record (soft) | ❌ | ❌ | ✅ |
| Dashboard summary | ❌ | ✅ | ✅ |
| Category breakdown | ❌ | ✅ | ✅ |
| Monthly trends | ❌ | ✅ | ✅ |
| Recent activity | ❌ | ✅ | ✅ |
| List all users | ❌ | ❌ | ✅ |
| Update user role | ❌ | ❌ | ✅ |
| Update user status | ❌ | ❌ | ✅ |
| Delete user | ❌ | ❌ | ✅ |

---

## API Reference

Full interactive docs with request/response schemas available at `http://localhost:3000/api-docs`.

### Base URL

```
http://localhost:3000/api
```

### Authentication

All protected routes require a Bearer token:

```
Authorization: Bearer <your_jwt_token>
```

---

### Auth

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/auth/register` | Public | Register a new user |
| `POST` | `/auth/login` | Public | Login — returns JWT token |
| `GET` | `/auth/me` | All roles | Get current authenticated user |

**Register body:**

```json
{ "name": "Jane Doe", "email": "jane@example.com", "password": "secret123" }
```

**Login response:**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGci...",
    "user": { "id": 1, "name": "Jane Doe", "email": "jane@example.com", "role": "admin" }
  }
}
```

---

### Users

> All endpoints require **Admin** role.

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/users` | List all users |
| `GET` | `/users/:id` | Get user by ID |
| `PATCH` | `/users/:id/role` | Update role (`viewer` / `analyst` / `admin`) |
| `PATCH` | `/users/:id/status` | Toggle status (`active` / `inactive`) |
| `DELETE` | `/users/:id` | Delete user (cannot delete own account) |

---

### Financial Records

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/records` | Admin | Create a financial record |
| `GET` | `/records` | All roles | List records with filters and pagination |
| `GET` | `/records/:id` | All roles | Get a single record |
| `PUT` | `/records/:id` | Admin | Update record fields |
| `DELETE` | `/records/:id` | Admin | Soft delete a record |

**Create record body:**

```json
{
  "amount": 5000.00,
  "type": "income",
  "category": "salary",
  "date": "2024-01-15",
  "notes": "January salary"
}
```

**GET /records query parameters:**

| Param | Type | Description |
|---|---|---|
| `type` | string | `income` or `expense` |
| `category` | string | Exact category match |
| `from` | date | Start date (`YYYY-MM-DD`) |
| `to` | date | End date (`YYYY-MM-DD`) |
| `search` | string | Search in `category` and `notes` |
| `page` | number | Page number (default: `1`) |
| `limit` | number | Results per page (default: `10`, max: `100`) |

---

### Dashboard

> All endpoints require **Analyst** or **Admin** role.

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/dashboard/summary` | Total income, expense, and net balance |
| `GET` | `/dashboard/by-category` | Totals grouped by category and type |
| `GET` | `/dashboard/trends` | Monthly income/expense/net (`?year=2024`) |
| `GET` | `/dashboard/recent` | Last N records (`?limit=10`, max 50) |

**Summary response:**

```json
{
  "success": true,
  "data": {
    "total_income": 85000.00,
    "total_expense": 32000.00,
    "net_balance": 53000.00,
    "total_records": 148
  }
}
```

---

## Error Handling

Every error follows a consistent structure:

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "amount", "message": "Amount must be greater than 0" }
  ]
}
```

The `errors` array is populated for validation failures (`400`). All other errors return an empty array.

| Code | When |
|---|---|
| `200` | Successful read/update |
| `201` | Successful creation |
| `400` | Validation failed or malformed input |
| `401` | Missing, invalid, or expired token |
| `403` | Insufficient role or inactive account |
| `404` | Resource not found (or soft deleted) |
| `409` | Duplicate email or constraint collision |
| `429` | Rate limit exceeded |
| `500` | Unexpected server error |

---

## Assumptions

1. **First registered user becomes Admin.** This avoids a manual seed requirement for bootstrapping. Every subsequent registration defaults to `viewer`.

2. **Soft delete only on records.** Financial records are never physically removed — `is_deleted = 1` excludes them from all queries and aggregations. This preserves audit history and data integrity.

3. **JWT is stateless with no refresh tokens.** The token encodes `id`, `email`, and `role`. On every request, the middleware verifies the token *and* re-fetches the user from the DB to confirm the account still exists and is active.

4. **SQLite with WAL mode.** `journal_mode = WAL` is enabled for better concurrent read performance. This makes SQLite a legitimate choice beyond just prototyping.

5. **Analysts are read-only on records.** Analysts can query all records and access all dashboard analytics but cannot create, modify, or delete data. This reflects a clear separation between data operators (Admin) and data consumers (Analyst).

6. **Dates as ISO text strings.** SQLite has no native `DATE` type. All dates are stored as `TEXT` in `YYYY-MM-DD` format, which sorts alphabetically = chronologically and works correctly with SQLite's `strftime()` functions.

---

## Tradeoffs

| Decision | Reasoning |
|---|---|
| **SQLite over PostgreSQL** | Zero infrastructure. The DB is a single file created on startup — no server, no credentials, no migrations tooling needed. WAL mode handles concurrent reads adequately for this scope. |
| **Raw SQL over ORM** | Makes every query explicit and readable. Reviewers can see exactly how filtering, aggregation, and pagination work without tracing through ORM abstraction layers. |
| **`better-sqlite3` (synchronous)** | Unlike the async `sqlite3` package, `better-sqlite3` uses synchronous execution which eliminates callback complexity and pairs cleanly with Express's synchronous middleware model. |
| **Zod v4 over Joi** | Zod schemas double as type definitions, cleanly strip unknown fields, and produce structured field-level errors. The `validateBody()` middleware factory keeps validation co-located with schemas, not spread across routes. |
| **Custom `AppError` class** | A single `throw new AppError('message', 404)` in any service propagates cleanly to the global error handler without try/catch boilerplate in every controller. |
| **Soft delete over hard delete** | `is_deleted = 1` keeps historical records intact for dashboard aggregations. Hard deletes would corrupt trend data for past periods. |
| **Custom test runner over Jest** | `test-api.js` runs as a plain Node script with zero configuration overhead. It exercises the full HTTP layer — auth, RBAC, validation, and edge cases — in a single `npm run test:api` call. |
| **Rate limiting at API prefix** | `express-rate-limit` is applied to `/api/` only, keeping the health endpoint and Swagger UI unrestricted while protecting all business logic routes. |
