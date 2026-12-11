# Todo Management App

A small full-stack Todo application built to be **understood**, then **containerized with Docker**, then **deployed to Kubernetes**.

- React + TypeScript frontend (Vite)
- Node.js + Express + TypeScript REST API
- PostgreSQL accessed with plain SQL (`pg`), no ORM
- SQL migrations managed by `node-pg-migrate`

---

## 1. Project overview and architecture

```
 Browser                Backend (Express, :5000)                       PostgreSQL (:5432)
┌──────────┐  HTTP/JSON  ┌───────────────────────────────────────┐  SQL  ┌──────────────┐
│ React UI │ ──────────► │ Route → Controller → Service → Repo   │ ────► │   todo_db    │
│  :5173   │ ◄────────── │        (validation + errors)          │ ◄──── │ todos table  │
└──────────┘             └───────────────────────────────────────┘       └──────────────┘
```

- The **browser** talks only to the backend (`VITE_API_BASE_URL`). It never talks to PostgreSQL.
- The **backend** is the only component that knows the database credentials (from environment variables).
- Request flow inside the backend: **Route → Controller → Service → Repository → PostgreSQL**.

| Layer | Folder | Responsibility |
|---|---|---|
| Routes | `src/routes` | Map URL + HTTP method to a controller, attach validation |
| Validators | `src/validators` | Zod schemas describing valid input |
| Middleware | `src/middleware` | Validation, async error forwarding, error/404 handlers |
| Controllers | `src/controllers` | Read the request, call a service, send the HTTP response |
| Services | `src/services` | Business rules (e.g. "not found" errors). No HTTP, no SQL |
| Repositories | `src/repositories` | **All SQL lives here** |
| Config | `src/config` | Environment validation (`env.ts`) and the `pg` pool (`database.ts`) |
| Types | `src/types` | Shared TypeScript interfaces |

## 2. Technology stack

| Area | Tools |
|---|---|
| Frontend | React 19, TypeScript, Vite, plain CSS |
| Backend | Node.js 22, Express 5, TypeScript, Zod, dotenv, cors |
| Database | PostgreSQL 14+ (uses `gen_random_uuid()`), `pg` (node-postgres) |
| Migrations | `node-pg-migrate` with `.sql` files |
| Tests | Vitest + Supertest |
| Containers | Docker (multi-stage builds), nginx-unprivileged for the frontend |

## 3. Prerequisites

| Software | Version | Check with |
|---|---|---|
| Node.js | 20 or newer (22 recommended) | `node -v` |
| npm | comes with Node | `npm -v` |
| PostgreSQL | 14 or newer | `psql --version` |
| pgAdmin 4 | any recent version | open the app |
| Git | any | `git --version` |
| Docker | only needed for section 18 | `docker --version` |

## 4. Repository structure

```
todo-app/
├── README.md
├── .gitignore
├── backend/
│   ├── src/
│   │   ├── config/        env.ts (validates env vars), database.ts (pg Pool)
│   │   ├── routes/        todo.routes.ts, health.routes.ts
│   │   ├── controllers/   todo.controller.ts
│   │   ├── services/      todo.service.ts
│   │   ├── repositories/  todo.repository.ts   <- the only place with SQL
│   │   ├── middleware/    validate.ts, asyncHandler.ts, errorHandler.ts, errors.ts
│   │   ├── validators/    todo.validator.ts (Zod schemas)
│   │   ├── types/         todo.ts
│   │   ├── app.ts         builds the Express app (no listen - easy to test)
│   │   └── server.ts      checks the DB, starts listening, graceful shutdown
│   ├── migrations/        001_create_todos_table.sql, 002_add_indexes.sql
│   ├── scripts/           migrate.mjs, migration-status.mjs, seed.mjs, db-config.mjs
│   ├── tests/             todos.test.ts
│   ├── Dockerfile
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/    TodoForm.tsx, TodoItem.tsx
    │   ├── pages/         TodosPage.tsx
    │   ├── services/      api.ts (all fetch calls)
    │   └── types/         todo.ts
    ├── public/
    ├── nginx.conf         used by the Docker image
    ├── Dockerfile
    ├── .env.example
    └── package.json
```

## 5. Install PostgreSQL locally

**Windows**
1. Download the installer from <https://www.postgresql.org/download/windows/> (EDB installer).
2. Keep the default port `5432`, and set a password for the `postgres` user. **Remember it.**
3. Let the installer include **pgAdmin 4** and **Command Line Tools**.
4. Add `C:\Program Files\PostgreSQL\<version>\bin` to your `PATH` if `psql` is not found.

**macOS** (Homebrew)
```bash
brew install postgresql@16
brew services start postgresql@16
# Homebrew creates a superuser named after your macOS user, with no password.
# To use the "postgres" user from .env.example, create it:
createuser -s postgres
psql -d postgres -c "ALTER USER postgres PASSWORD 'your_password';"
```
Install pgAdmin from <https://www.pgadmin.org/download/pgadmin-4-macos/>.

**Linux (Ubuntu/Debian)**
```bash
sudo apt update
sudo apt install -y postgresql postgresql-contrib
sudo systemctl enable --now postgresql
sudo -u postgres psql -c "ALTER USER postgres PASSWORD 'your_password';"
```
Install pgAdmin from <https://www.pgadmin.org/download/pgadmin-4-apt/>.

Check that it is running: `psql -U postgres -h localhost -c "SELECT version();"` (enter the password).

## 6. Create the `todo_db` database

Command line (all platforms):
```bash
psql -U postgres -h localhost -c "CREATE DATABASE todo_db;"
```
Or in pgAdmin: right-click **Databases → Create → Database…**, name it `todo_db`, **Save**.

Migrations create the tables; you only create the empty database.

## 7. Connect with pgAdmin

1. Open pgAdmin → right-click **Servers → Register → Server…**
2. **General** tab: Name = `Local Postgres`.
3. **Connection** tab: Host = `localhost`, Port = `5432`, Maintenance database = `postgres`, Username = `postgres`, Password = your password. Save.
4. Expand **Servers → Local Postgres → Databases → todo_db → Schemas → public → Tables**.
   After migrations you will see `todos` and `pgmigrations`. Right-click `todos` → **View/Edit Data → All Rows**.

## 8. Configure the backend `.env`

```bash
cd backend
cp .env.example .env          # Windows PowerShell: Copy-Item .env.example .env
```
Edit `backend/.env` and set `DB_PASSWORD` (and `DB_USER`/`DB_HOST` if yours differ):
```
PORT=5000
NODE_ENV=development
DB_HOST=localhost
DB_PORT=5432
DB_NAME=todo_db
DB_USER=postgres
DB_PASSWORD=your_password
DB_SSL=false
CORS_ORIGIN=http://localhost:5173
```
`CORS_ORIGIN` is the browser origin allowed to call the API (extra variable, not in the original brief). The backend refuses to start if a required variable is missing and tells you which one. `.env` is git-ignored: never commit it.

## 9. Configure the frontend `.env`

```bash
cd frontend
cp .env.example .env
```
Content:
```
VITE_API_BASE_URL=http://localhost:5000/api
```
Everything prefixed `VITE_` is embedded in the browser JavaScript, so **never put secrets or database details there**.

## 10. Install dependencies

```bash
cd backend  && npm install
cd ../frontend && npm install
```

## 11. Run database migrations

From `backend/`:
```bash
npm run migrate:up        # apply all pending migrations
npm run migrate:status    # see what is applied / pending
```

**How migrations work**
- Each file in `backend/migrations/` has two sections: `-- Up Migration` (apply) and `-- Down Migration` (undo).
- Files run in filename order: `001_…` before `002_…`.
- `node-pg-migrate` records applied files in a table called `pgmigrations`. On `migrate:up` it runs only the files not yet recorded, so running it twice is safe.
- Connection settings come from the same `DB_*` variables in `backend/.env` (via `scripts/migrate.mjs`).
- The app **never** creates, drops or migrates anything at startup. Migrations are an explicit step you run.
- To change the schema later, create a new file instead of editing an applied one:
  `npm run migrate:create add_due_date_to_todos` (creates a new SQL file in `migrations/`).

## 12. Roll back migrations

```bash
npm run migrate:down        # undo the most recent migration only
npm run migrate:down:all    # undo everything (drops the todos table and its data!)
```
Rolling back runs the `-- Down Migration` section. Run `npm run migrate:up` to apply again.

## 13. Seed sample data (optional)

```bash
npm run seed
```
Inserts 4 sample todos. Safe to run twice (it skips titles that already exist).

## 14. Start the backend

```bash
cd backend
npm run dev        # auto-restarts on file changes
```
You should see `Connected to PostgreSQL…` and `API listening on http://localhost:5000`.
Check: <http://localhost:5000/health>

Production-style run: `npm run build && npm start`.

## 15. Start the frontend (second terminal)

```bash
cd frontend
npm run dev
```
Open <http://localhost:5173>.

### Command order (cheat sheet)
```bash
# one time
psql -U postgres -h localhost -c "CREATE DATABASE todo_db;"
cd backend  && cp .env.example .env     # edit DB_PASSWORD
npm install && npm run migrate:up && npm run seed
cd ../frontend && cp .env.example .env && npm install

# every time (two terminals)
cd backend  && npm run dev
cd frontend && npm run dev
```

## 16. API reference

Base URL: `http://localhost:5000`. Successful responses are wrapped as `{ "data": ... }`. Errors look like `{ "error": { "message": "...", "details": [...] } }`.

| Method | Path | Purpose | Success |
|---|---|---|---|
| GET | `/health` | Liveness (process is up, no DB call) | 200 |
| GET | `/health/ready` | Readiness (checks DB connection) | 200 / 503 |
| GET | `/api/todos` | List todos (newest first). Optional `?status=PENDING` or `COMPLETED` | 200 |
| GET | `/api/todos/:id` | Get one todo | 200 |
| POST | `/api/todos` | Create a todo | 201 |
| PUT | `/api/todos/:id` | Update title / description / status (send at least one field) | 200 |
| PATCH | `/api/todos/:id/status` | Mark completed or pending | 200 |
| DELETE | `/api/todos/:id` | Delete a todo | 204 (no body) |

Error codes: `400` validation failed or bad UUID, `404` todo/route not found, `500` unexpected error.

**Create** — `POST /api/todos`
```json
{ "title": "Write README", "description": "Optional text" }
```
Response `201`:
```json
{
  "data": {
    "id": "16202c07-4453-4716-903e-e99005ff48e0",
    "title": "Write README",
    "description": "Optional text",
    "status": "PENDING",
    "created_at": "2026-12-11T07:52:54.341Z",
    "updated_at": "2026-12-11T07:52:54.341Z"
  }
}
```
**Update** — `PUT /api/todos/:id`
```json
{ "title": "Write a better README", "description": null }
```
**Change status** — `PATCH /api/todos/:id/status`
```json
{ "status": "COMPLETED" }
```
**Validation error** — `POST /api/todos` with `{ "title": "" }` → `400`
```json
{ "error": { "message": "Validation failed", "details": [ { "field": "title", "message": "title is required" } ] } }
```

## 17. Testing the API

**curl** (macOS/Linux/Git Bash):
```bash
curl http://localhost:5000/health
curl http://localhost:5000/api/todos
curl -X POST http://localhost:5000/api/todos -H "Content-Type: application/json" \
     -d '{"title":"Try curl","description":"hello"}'
curl http://localhost:5000/api/todos/<id>
curl -X PUT http://localhost:5000/api/todos/<id> -H "Content-Type: application/json" -d '{"title":"Renamed"}'
curl -X PATCH http://localhost:5000/api/todos/<id>/status -H "Content-Type: application/json" -d '{"status":"COMPLETED"}'
curl -X DELETE http://localhost:5000/api/todos/<id> -i
```
**Windows PowerShell** (curl is an alias there; use `curl.exe` or):
```powershell
Invoke-RestMethod -Method Post -Uri http://localhost:5000/api/todos -ContentType "application/json" -Body '{"title":"Try PowerShell"}'
```
**Postman:** create requests with the URLs above; for POST/PUT/PATCH choose **Body → raw → JSON**.

**Automated tests** (no database needed; the repository layer is replaced by an in-memory fake):
```bash
cd backend && npm test
```
Type checks: `npm run typecheck` in `backend/` and `frontend/`.

## 18. Docker images

Docker is **not required** for local development. When ready:

```bash
# Backend  (container port 5000)
cd backend
docker build -t todo-backend:1.0 .

# Frontend (container port 8080)
cd ../frontend
docker build -t todo-frontend:1.0 --build-arg VITE_API_BASE_URL=http://localhost:5000/api .
```
Run them against the PostgreSQL on your machine:
```bash
docker run --rm -p 5000:5000 \
  -e DB_HOST=host.docker.internal -e DB_PORT=5432 -e DB_NAME=todo_db \
  -e DB_USER=postgres -e DB_PASSWORD=your_password -e DB_SSL=false \
  -e CORS_ORIGIN=http://localhost:8080 todo-backend:1.0

docker run --rm -p 8080:8080 todo-frontend:1.0
```
Open <http://localhost:8080>.

| Image | Port | Notes |
|---|---|---|
| `todo-backend` | 5000 | Runs as user `node`. Contains `migrations/` and `scripts/`, so the same image can run `node scripts/migrate.mjs up` later (e.g. a Kubernetes Job). |
| `todo-frontend` | 8080 | nginx-unprivileged (non-root, hence 8080). Has a `/healthz` endpoint. |

Notes:
- `host.docker.internal` works on Docker Desktop (Windows/macOS). On Linux add `--add-host=host.docker.internal:host-gateway` and make sure PostgreSQL accepts connections from Docker (`listen_addresses` and `pg_hba.conf`).
- `VITE_API_BASE_URL` is baked into the frontend at **build time**. A different API URL means rebuilding the image. Keep this in mind for Kubernetes (it must be a URL the user's browser can reach).
- No PostgreSQL runs inside these images.

## 19. Troubleshooting

| Problem | Likely cause / fix |
|---|---|
| Backend prints `Invalid or missing environment variables` | `backend/.env` missing or incomplete. Copy `.env.example` and fill it in. |
| `password authentication failed for user "postgres"` | Wrong `DB_PASSWORD`. Test with `psql -U postgres -h localhost`. Reset: `ALTER USER postgres PASSWORD 'new';` |
| `ECONNREFUSED 127.0.0.1:5432` | PostgreSQL is not running or uses another port. Windows: Services → postgresql. macOS: `brew services list`. Linux: `sudo systemctl status postgresql`. |
| `database "todo_db" does not exist` | Create it (section 6). |
| `relation "todos" does not exist` | Run `npm run migrate:up`. |
| `function gen_random_uuid() does not exist` | PostgreSQL older than 13. Upgrade, or run `CREATE EXTENSION pgcrypto;` in `todo_db`. |
| `psql: command not found` | Add PostgreSQL's `bin` folder to your `PATH`. |
| Frontend shows "Cannot reach the API" | Backend not running, or `VITE_API_BASE_URL` wrong. Restart `npm run dev` after editing `.env`. |
| Browser console shows a CORS error | `CORS_ORIGIN` in `backend/.env` must match the exact frontend origin (e.g. `http://localhost:5173`). Restart the backend. |
| Port 5000 already in use | Change `PORT` in `backend/.env` and update `VITE_API_BASE_URL`. (macOS AirPlay Receiver can occupy 5000: turn it off or change the port.) |
| Migration says a file is out of order | Do not rename applied migration files; add new ones instead. |
| Docker container cannot reach local PostgreSQL | See notes in section 18 (`host.docker.internal`, `pg_hba.conf`, `listen_addresses`). |

## Next steps (Kubernetes learning path)

Planned later, not included yet: Kubernetes manifests (Namespace, Deployments, a PostgreSQL StatefulSet, Services, ConfigMaps, Secrets, NetworkPolicies, Ingress). The backend's `DB_*` variables map directly onto a ConfigMap (host, port, name, user) and a Secret (password), and `/health` and `/health/ready` are ready-made liveness and readiness probes.
