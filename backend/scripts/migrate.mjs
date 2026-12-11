// Thin wrapper around node-pg-migrate so it uses the DB_* variables from .env.
// Usage (via npm scripts):  node scripts/migrate.mjs up | down 1 | create <name>
import { spawnSync } from 'node:child_process';
import { databaseUrl } from './db-config.mjs';

const args = process.argv.slice(2);
if (args.length === 0) {
  console.error('Usage: node scripts/migrate.mjs <up|down [count]|create <name>>');
  process.exit(1);
}

const result = spawnSync(
  'node-pg-migrate',
  [...args, '--migrations-dir', 'migrations', '--migration-file-language', 'sql'],
  {
    stdio: 'inherit',
    shell: true, // lets Windows find node-pg-migrate.cmd in node_modules/.bin
    env: { ...process.env, DATABASE_URL: databaseUrl() },
  },
);
process.exit(result.status ?? 1);
