# Finance Dashboard Backend

A role-based finance data management backend built with **Node.js**, **Express**, and **SQLite**.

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

This backend powers a finance dashboard where users with different roles (Viewer, Analyst, Admin) interact with financial records. It supports:

- **JWT-based authentication**
- **Role-based access control (RBAC)** via modular middleware
- **Comprehensive CRUD operations** on financial records with soft-delete capabilities
- **Dashboard-level analytics** with dynamic period-to-period trend calculations
- **Granular pagination, filtering, and search** capabilities across records
- **End-to-End Validation** protecting endpoints with stringent robust Zod schemas

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Node.js 18+ with Express.js 4.x |
| Database | SQLite3 via `better-sqlite3` (WAL-mode configured for high concurrency) |
| Auth | JSON Web Tokens (`jsonwebtoken`) & `bcryptjs` |
| Input Validation | Zod v4 (Strict schema parsing) |
| API Docs | Swagger UI (`swagger-ui-express` with OpenAPI 3.0 spec) |
| Rate Limiting | `express-rate-limit` |
| Dev/Logging | Nodemon, Morgan |

---

## Project Structure

```
finance-backend/
│
├── src/
│   ├── config/
│   │   ├── db.js                 # SQLite database singleton configured with WAL
│   │   └── swagger.js            # Swagger configuration and base definition
│   │
│   ├── middleware/
│   │   ├── auth.js               # JWT verification
│   │   ├── rbac.js               # RBAC factory block execution
│   │   └── errorHandler.js       # Global boundary enforcing uniform JSON errors
│   │
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── auth.routes.js 
│   │   │   ├── auth.controller.js
│   │   │   └── auth.service.js   # Reg/Log with auto-admin and password hashing
│   │   ├── users/
│   │   │   ├── users.routes.js
│   │   │   ├── users.controller.js
│   │   │   └── users.service.js  # Dedicated User Management with self-action protection
│   │   ├── records/
│   │   │   ├── records.routes.js
│   │   │   ├── records.controller.js
│   │   │   └── records.service.js # CRUD, paging, filters, strict soft-deletes
│   │   └── dashboard/
│   │       ├── dashboard.routes.js
│   │       ├── dashboard.controller.js
│   │       └── dashboard.service.js # SQL aggregation aggregations and metrics
│   │
│   ├── utils/
│   │   ├── AppError.js           # Custom Express Error Class
│   │   ├── response.js           # Uniform JSON payload factory
│   │   └── validators.js         # Centralized Zod Object definitions
│   │
│   ├── seed.js                   # Robust dummy data hydration script
│   └── app.js                    # Server orchestration and routing boundary
│
├── test-api.js                   # Thorough, automated CLI API testing tool
├── package.json
└── README.md
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Installation

```bash
# Clone the repository
git clone https://github.com/rupanshsoni/Finance-Backend.git
cd Finance-Backend

# Install dependencies
npm install

# Copy environment config
cp .env.example .env
```

---

## NPM Scripts

We have provided powerful npm commands to orchestrate your instance:

```bash
# 🚀 Start Production server
npm start

# 🛠 Start Development server with auto-reloading
npm run dev

# 🌱 Seed Database (Destructive)
# Removes preexisting data and instantiates 3 Users (one per role) 
# and populates 20 rich financial transactions across varying timespans.
npm run seed

# 🧪 Run Automated Integration Suite
# Spans 50+ validations hitting edge cases like Zod rejections, 
# token anomalies, and constraint violations seamlessly checking statuses.
npm run test:api
```

### Seeding Strategy

The absolute fastest way to bootstrap your application is to run `npm run seed`.
This gives you three active users to login with instantly:
- `admin@example.com` / `admin123`
- `analyst@example.com` / `analyst123`
- `viewer@example.com` / `viewer123`

*(Alternatively, hit `POST /api/auth/register` without seeding — **the first registered user is ALWAYS seamlessly assigned the `admin` role**).*

---

## Environment Variables

```env
PORT=3000
JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=7d
DB_PATH=./database.db
```

See `.env.example` for reference.

---

## Roles & Permissions

| Action | Viewer | Analyst | Admin |
|---|:---:|:---:|:---:|
| Login / Register | ✅ | ✅ | ✅ |
| View own profile | ✅ | ✅ | ✅ |
| List financial records | ✅ | ✅ | ✅ |
| View single record | ✅ | ✅ | ✅ |
| Create record | ❌ | ❌ | ✅ |
| Update record | ❌ | ❌ | ✅ |
| Delete record | ❌ | ❌ | ✅ |
| View dashboard summary | ❌ | ✅ | ✅ |
| View category totals | ❌ | ✅ | ✅ |
| View monthly trends | ❌ | ✅ | ✅ |
| View recent activity | ❌ | ✅ | ✅ |
| List all users | ❌ | ❌ | ✅ |
| Update user role | ❌ | ❌ | ✅ |
| Update user status | ❌ | ❌ | ✅ |
| Delete user | ❌ | ❌ | ✅ |

---

## API Reference

Full interactive OpenAPI 3 docs available at `http://localhost:3000/api-docs` after starting the server via `npm run dev`.

### Base URL

```
http://localhost:3000/api
```

### Auth Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Register a new user |
| POST | `/auth/login` | Public | Login, returns JWT |
| GET | `/auth/me` | All roles | Get current user info |

### User Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/users` | Admin | List all users |
| GET | `/users/:id` | Admin | Get user by ID |
| PATCH | `/users/:id/role` | Admin | Update user role |
| PATCH | `/users/:id/status` | Admin | Activate / deactivate |
| DELETE | `/users/:id` | Admin | Delete user |

### Records Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/records` | Admin | Create a new record |
| GET | `/records` | All roles | List records (filterable) |
| GET | `/records/:id` | All roles | Get single record |
| PUT | `/records/:id` | Admin | Explicit schema update mechanism |
| DELETE | `/records/:id` | Admin | Soft delete record |

#### Query Parameters for `GET /records`

| Param | Type | Example | Description |
|---|---|---|---|
| `type` | string | `income` | Filter by type |
| `category` | string | `salary` | Filter by category |
| `from` | date | `2024-01-01` | Start date |
| `to` | date | `2024-12-31` | End date |
| `search` | string | `rent` | ILIKE-based search resolving in category/notes |
| `page` | number | `1` | Page number |
| `limit` | number | `10` | Results per page |

### Dashboard Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/dashboard/summary` | Analyst, Admin | Total income, expense, balance |
| GET | `/dashboard/by-category` | Analyst, Admin | Category-wise totals |
| GET | `/dashboard/trends` | Analyst, Admin | Monthly trends (aggregates automatically) |
| GET | `/dashboard/recent` | Analyst, Admin | Recent N transactions |

---

## Error Handling

All errors correctly resolve against a uniform structure configured natively in `middleware/errorHandler.js`:

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "notes",
      "message": "Notes must not exceed 500 characters"
    }
  ]
}
```

### HTTP Status Codes Used

| Code | Trigger Constraint |
|---|---|
| **200** | OK |
| **201** | Successfully inserted items. |
| **400** | Zod format schemas failure, `AppErrors` like malformed inputs. |
| **401** | Unauthorized (missing/malformed Bearer JWT token) |
| **403** | Forbidden (`allowRoles` middleware caught illegal trajectory) |
| **404** | Resource target identifier missed or softly wiped from existence. |
| **409** | Identity/Resource overlapping collision (e.g. Email duplicate) |
| **500** | Critical Internal Server Failure |

---

## Assumptions

1. **First registered user becomes Admin** — simplifies bootstrapping without forcing explicit CLI/DB calls.
2. **Soft delete on records** — Active tracking. Records are never physically discarded; resolving `is_deleted = 1` immediately isolates them from future metric aggregates.
3. **JWT stored client-side** — Focus intentionally constrained to local access authentication without session state maps on the backend.
4. **SQLite is phenomenally sufficient** — avoids infrastructure bloat, keeping DB strictly constrained as an embedded artifact fully configured on `npm install`. WAL Mode ensures high capability throughput.
5. **Analysts cannot mutate records** — tightly scoped domain definitions, Admins manage data whilst Analysts can extrapolate summaries and metrics visually.
6. **Dates stored as ISO strings** — SQLite abstracts date objects as `TEXT YYYY-MM-DD`. Native aggregate strings allow deterministic ordering and extraction.

---

## Tradeoffs

| Decision | Reason |
|---|---|
| **SQLite over PostgreSQL** | Zero setup required; fully file-based. Perfect for lightweight, reliable testing scopes while honoring SQL principles perfectly. |
| **Raw SQL over ORMs** | Avoids magical black-box behaviors. Ensures reviewers explicitly see how performance aggregates, conditional boundaries, and indexed constraints function. |
| **Zod over Joi** | Zod v4 supplies exceptionally fluid functional maps ensuring types parse safely allowing immediate payload cleansing. |
| **Custom Test script over Jest** | Implemented `test-api.js` over heavy test runners strictly minimizing payload overhead and providing instantaneous ASCII end-to-end status visibility. |
