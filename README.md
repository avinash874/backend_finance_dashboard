# Assignment backend

Finance **REST API** with **role-based access control (RBAC)**. It handles users, JWT authentication, financial records, and dashboard aggregates (summary, trends, recent activity). The runnable service lives in **`backend/`**.

---

## What the backend does

- **Auth**: Register (new users start as **Viewer**) and login; responses include a **JWT** for protected routes.
- **Users**: Admins can list users and patch **role** / **status** (`Viewer`, `Analyst`, `Admin` and `active` / `inactive`).
- **Financial records**: Analysts and Admins can list and read records (scoped by role); only **Admin** can create, update, or delete.
- **Dashboard**: Authenticated users get summary, trends, and recent activity (data scope depends on role—see `backend/README.md` for the full matrix).

---

## Tech stack

| Layer | Technology |
|--------|------------|
| Runtime | **Node.js** 18+ (ES modules: `"type": "module"`) |
| HTTP | **Express** 4 |
| Database | **MongoDB** via **Mongoose** 8 |
| Auth | **jsonwebtoken** (Bearer JWT), **bcryptjs** for passwords |
| Validation | **express-validator** |
| Security / ops | **helmet**, **cors**, **express-rate-limit** (global + stricter auth routes) |
| Logging | **morgan** |
| API docs | **swagger-ui-express** + OpenAPI spec in `backend/src/config/openapi.js` |

---

## How it is implemented (high level)

The code is organized in layers so HTTP, auth rules, and business logic stay separated:

- **`routes/`** — Mounts paths under `/api` (auth, users, financial-records, dashboard).
- **`controllers/`** — Parses requests and returns JSON; delegates to services.
- **`services/`** — Business rules and MongoDB queries (including role-based data scope).
- **`models/`** — Mongoose schemas for `User` and `FinancialRecord`.
- **`middleware/`** — `authenticate` (JWT), `authorize` (Admin / Analyst-or-Admin), `validateRequest`, `errorHandler`, `notFound`.
- **`validators/`** — Reusable express-validator chains for bodies, params, and query strings.
- **`config/`** — `env.js` (required env vars), `database.js`, **`openapi.js`** (Swagger / OpenAPI document).

The Express app is built in **`backend/src/app.js`** (middleware, `/health`, `/api-docs`, `/openapi.json`, `/api` router). **`backend/src/server.js`** connects to MongoDB then listens on `PORT`.

For **design assumptions**, **route tables**, and **RBAC matrix**, see **`backend/README.md`**.

---

## Prerequisites

- **Node.js** 18 or newer  
- **MongoDB** running locally or **MongoDB Atlas** (connection string in `.env`)

---

## How to set up and run

From the repository root:

```bash
cd backend
cp .env.example .env
```

Edit **`backend/.env`** and set at least:

- **`MONGODB_URI`** — e.g. `mongodb://127.0.0.1:27017/finance_dashboard` or your Atlas URI  
- **`JWT_SECRET`** — a long random string in production  

Optional:

- **`PORT`** — default **4000** if omitted  
- **`JWT_EXPIRES_IN`** — default **7d**  
- **`NODE_ENV`** — e.g. `development`

Install and start:

```bash
npm install
npm run dev
```

For production-style run (no file watcher):

```bash
npm start
```

You should see a log line like: `Finance API listening on port 4000`.

---

## Quick checks (without Swagger)

| Check | URL / action |
|--------|----------------|
| Liveness | `GET http://localhost:4000/health` |
| Short index | `GET http://localhost:4000/` |
| Route summary JSON | `GET http://localhost:4000/api/info` (also `GET /api`) |

Replace **4000** with your `PORT` if you changed it.

---

## How to run and test the API with Swagger UI

Swagger UI is served by the same Express app so you can **browse all documented endpoints**, fill request bodies, and execute calls from the browser.

1. **Start the server** (see above): `cd backend && npm run dev` (or `npm start`).
2. **Open Swagger UI** in a browser:  
   **`http://localhost:4000/api-docs`**  
   (use your real host/port if not local or if `PORT` differs.)
3. **Public routes first**: expand **Auth**, try **POST `/api/auth/register`** or **POST `/api/auth/login`**. On success, the response includes a **`token`**.
4. **Authorize protected routes**: click the green **Authorize** button at the top, choose **bearerAuth**, paste the **JWT only** (Swagger adds the `Bearer` prefix), then **Authorize** and **Close**.
5. **Call protected APIs**: try **Users**, **Financial records**, or **Dashboard** operations. If you get **403**, your user may not have the right role (e.g. listing users requires **Admin**).
6. **Raw OpenAPI JSON** (for Postman, codegen, etc.):  
   **`http://localhost:4000/openapi.json`**

The OpenAPI document is maintained in **`backend/src/config/openapi.js`**. If you add or change routes in code, update that file so Swagger stays accurate.

On production (e.g. Vercel), open **`https://<your-deployment>/api-docs`** — the spec uses a relative server URL (`/`), so Try it out targets the same host.

---

## Deploy on Vercel

This repo keeps the API in **`backend/`**. Vercel needs that folder as the project root and a few env vars.

### Files used by Vercel

| File | Purpose |
|------|--------|
| **`backend/vercel.json`** | Sends every path to the serverless handler (`rewrites` → `/api`). |
| **`backend/api/index.js`** | Connects MongoDB (reuses connection when warm), then runs the Express `app`. |

Also in code: **`trust proxy`** when `VERCEL` is set (correct client IP for rate limiting), and **mongoose** skips reconnect if already connected (better for serverless).

### Steps

1. Push the repo to GitHub (or GitLab / Bitbucket).
2. In [Vercel](https://vercel.com), **New Project** → import the repo.
3. Set **Root Directory** to **`backend`** (important if the repo is not only the API).
4. **Environment variables** (Production / Preview as needed), same names as `.env.example`:
   - **`MONGODB_URI`** — use **MongoDB Atlas**; allow **`0.0.0.0/0`** (or Vercel’s egress) in Atlas **Network Access** so serverless can connect.
   - **`JWT_SECRET`**
   - Optional: **`JWT_EXPIRES_IN`**, **`NODE_ENV=production`**
5. Deploy. Your app URL will serve **`/health`**, **`/api-docs`**, **`/api/...`** on the same domain.

**Note:** `PORT` is ignored on Vercel (the platform assigns the port). Local `npm start` still uses `PORT` from `.env`.

---

## More detail

- **API routes, roles, and troubleshooting**: **`backend/README.md`**
