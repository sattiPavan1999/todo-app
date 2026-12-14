# Todo App

A React frontend and an ASP.NET Core API backed by PostgreSQL.

| Part | Stack | Local URL |
| --- | --- | --- |
| Frontend | React, TypeScript, Vite | http://localhost:5173 |
| Backend | ASP.NET Core (.NET 10), EF Core, PostgreSQL | http://localhost:5256 |
| API docs | Swagger (Development only) | http://localhost:5256/swagger |

The frontend calls `http://localhost:5256/api`. CORS on the API allows `http://localhost:5173`.

## Prerequisites

- [.NET 10 SDK](https://dotnet.microsoft.com/download)
- [Node.js 22+](https://nodejs.org/) and npm
- [PostgreSQL](https://www.postgresql.org/) listening on `localhost:5432`
- EF Core CLI (used once to apply migrations):

```bash
dotnet tool install --global dotnet-ef
```

## Database

Create the database, then apply the existing migration from `Todo.Api`:

```bash
createdb todo_db
cd Todo.Api
dotnet ef database update
```

The default connection string is in `Todo.Api/appsettings.json`:

```
Host=localhost;Port=5432;Database=todo_db;Username=postgres;Password=postgres
```

To use different credentials, add `Todo.Api/.env` (loaded at startup and kept out of git):

```
ASPNETCORE_ENVIRONMENT=Development
ConnectionStrings__DefaultConnection=Host=localhost;Port=5432;Database=todo_db;Username=postgres;Password=postgres
```

Run API commands from the `Todo.Api` directory so that file is picked up.

## Backend

```bash
cd Todo.Api
dotnet restore
dotnet run
```

`dotnet run` uses the `http` profile and serves the API at http://localhost:5256.

HTTPS is available on https://localhost:7173 (HTTP stays on 5256):

```bash
dotnet run --launch-profile https
```

Todos are exposed at `/api/todos`.

## Frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. `frontend/.env.development` already points the client at the local API:

```
VITE_API_URL=http://localhost:5256/api
```

Copy `frontend/.env.example` if that file is missing. Restart `npm run dev` after changing it.

Other scripts:

```bash
npm run lint      # oxlint
npm run build     # typecheck and production build
npm run preview   # serve the production build
```

`frontend/.env.production` sets `VITE_API_URL=/api`, so a deployed build expects the API on the same origin under `/api`.

## Run both

Start PostgreSQL, then use two terminals:

```bash
# terminal 1
cd Todo.Api
dotnet run
```

```bash
# terminal 2
cd frontend
npm install
npm run dev
```

Confirm the API at http://localhost:5256/swagger, then use the app at http://localhost:5173.
