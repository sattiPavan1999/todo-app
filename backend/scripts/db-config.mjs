// Shared by the migration and seed scripts. Reads the same DB_* variables as the app.
import 'dotenv/config';

const required = ['DB_HOST', 'DB_PORT', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'];
const missing = required.filter((name) => !process.env[name]);
if (missing.length > 0) {
  console.error(`Missing environment variables: ${missing.join(', ')}`);
  console.error('Copy backend/.env.example to backend/.env and fill in the values.');
  process.exit(1);
}

const ssl = process.env.DB_SSL === 'true';

export const pgConfig = {
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  ssl: ssl ? { rejectUnauthorized: false } : false,
};

/** Connection URL used by node-pg-migrate (credentials are URL-encoded). */
export function databaseUrl() {
  const u = encodeURIComponent(pgConfig.user);
  const p = encodeURIComponent(pgConfig.password);
  const base = `postgres://${u}:${p}@${pgConfig.host}:${pgConfig.port}/${pgConfig.database}`;
  return ssl ? `${base}?sslmode=no-verify` : base;
}
