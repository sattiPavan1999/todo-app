// Prints which migration files have been applied and which are still pending.
import { readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { pgConfig } from './db-config.mjs';

const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'migrations');
const files = readdirSync(dir)
  .filter((f) => f.endsWith('.sql'))
  .map((f) => f.replace(/\.sql$/, ''))
  .sort();

const client = new pg.Client(pgConfig);
try {
  await client.connect();
  let applied = new Map();
  try {
    const { rows } = await client.query('SELECT name, run_on FROM pgmigrations');
    applied = new Map(rows.map((r) => [r.name, r.run_on]));
  } catch (err) {
    if (err.code !== '42P01') throw err; // 42P01 = table does not exist yet (nothing migrated)
  }
  console.log(`Database: ${pgConfig.database} @ ${pgConfig.host}:${pgConfig.port}\n`);
  for (const name of files) {
    const when = applied.get(name);
    console.log(`${when ? '[applied]' : '[pending]'} ${name}${when ? `  (${new Date(when).toISOString()})` : ''}`);
  }
} catch (err) {
  console.error(`Could not read migration status: ${err.message}`);
  process.exitCode = 1;
} finally {
  await client.end();
}
