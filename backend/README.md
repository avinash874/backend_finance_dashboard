# Finance Data Processing & Access Control Backend

Node.js (Express) + MongoDB (Mongoose) API for a finance dashboard: users, roles, financial records, aggregated dashboard data, and JWT-based RBAC.

## Assumptions & design choices

1. **Registration** creates users with role **Viewer** only. Promoting roles is an **Admin** action (prevents privilege escalation).
2. **Data scope**: **Viewer** and **Analyst** see dashboard aggregates for **their own** records only. **Admin** dashboard aggregates are **organization-wide** (all records). **Admin** record CRUD can access any record; **Analyst** is read-only and only their own rows.
3. **Viewer** can call **dashboard** endpoints (summary, trends, recent activity) but **cannot** list raw financial records—aligned with “view dashboard data” vs “view records” for Analyst.
4. **JWT** is sent as `Authorization: Bearer <token>`.
5. **Inactive** users cannot authenticate (blocked at login would duplicate DB check; blocked when using token via `authenticate`).

## Project structure

```
src/
  app.js                 # Express app, middleware, routes
  server.js              # DB connect + listen
  config/                # env, database
  constants/             # roles, statuses, record types
  controllers/           # HTTP layer — thin, delegates to services
  middleware/            # auth, RBAC, validation, errors
  models/                # Mongoose schemas
  routes/                # Route definitions
  services/              # Business logic & queries
  utils/                 # ApiError, asyncHandler, JWT helpers
  validators/            # express-validator chains
```

## Prerequisites

- Node.js 18+
- MongoDB 6+ (local or Atlas)

## Setup

```bash
cp .env.example .env
# Edit .env — set MONGODB_URI and JWT_SECRET
npm install
npm run dev
```

Quick checks in the browser or curl:

- `GET http://localhost:4000/health` — liveness
- `GET http://localhost:4000/` — short JSON welcome
- `GET http://localhost:4000/api/info` — lists main API paths (there is **no** bare `GET /api` route; real endpoints are `/api/auth/...`, `/api/dashboard/...`, etc.)

### Troubleshooting

| Symptom | Cause |
|--------|--------|
| `GET /` or `GET /api` returned **404** before | There was no handler for those exact paths. Use `/`, `/api/info`, or a concrete route like `/api/auth/login`. |
| `EADDRINUSE` / port **4000** in use | Another process (often a previous `npm run dev`) is still bound to the port. Stop it (Ctrl+C in that terminal) or set `PORT=4001` in `.env`. |
| `command not found: Export` in the terminal | Fix `~/.zshenv`: use lowercase `export`, not `Export`. |
| Mongo connection errors | Check `MONGODB_URI`, Atlas IP allowlist (`0.0.0.0/0` for dev), and DB user password. |

## API overview

Base path: `/api`

### Auth (public)

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/register` | Register `{ name, email, password }` → Viewer |
| POST | `/api/auth/login` | Login `{ email, password }` → `{ user, token }` |

### Users (Admin)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/users` | List users |
| PATCH | `/api/users/:id` | Update `{ role?, status? }` — at least one field |

### Financial records

| Method | Path | Role | Description |
|--------|------|------|-------------|
| GET | `/api/financial-records` | Analyst, Admin | List + filters: `type`, `category`, `dateFrom`, `dateTo`, `page`, `limit` |
| GET | `/api/financial-records/:id` | Analyst, Admin | Get one |
| POST | `/api/financial-records` | Admin | Create `{ amount, type, category, date, notes? }` |
| PATCH | `/api/financial-records/:id` | Admin | Partial update |
| DELETE | `/api/financial-records/:id` | Admin | Delete |

### Dashboard (Viewer+)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/dashboard/summary` | `totalIncome`, `totalExpenses`, `netBalance`, `categoryTotals` — optional `dateFrom`, `dateTo` |
| GET | `/api/dashboard/trends` | Weekly or monthly buckets — `granularity=week|month`, optional date range |
| GET | `/api/dashboard/recent` | Recent entries — `limit` (default 10) |

## Role matrix (enforced in routes + services)

| Capability | Viewer | Analyst | Admin |
|------------|--------|---------|-------|
| Dashboard summary / trends / recent | Yes | Yes | Yes (org-wide) |
| List / get financial records | No | Yes (own) | Yes (all) |
| Create / update / delete records | No | No | Yes |
| List / update users | No | No | Yes |

## Error responses

JSON shape: `{ success: false, error: string, details?: array }` with appropriate HTTP status (400 validation, 401 auth, 403 RBAC, 404 not found, 409 conflict, 500 server).

## Tradeoffs

- **No refresh tokens** — single access JWT; fine for an assignment demo.
- **Admin org-wide dashboard** — sensible for a small “company” dataset; could be narrowed per-tenant later.
- **Rate limiting** on auth + global limiter — basic abuse protection without Redis.

## Optional: promote first user to Admin (MongoDB shell)

```js
db.users.updateOne(
  { email: "you@example.com" },
  { $set: { role: "Admin" } }
)
```
