// Inserts a few sample todos. Run migrations first. Safe to run repeatedly (skips if titles exist).
import pg from 'pg';
import { pgConfig } from './db-config.mjs';

const samples = [
  ['Install PostgreSQL', 'Install it locally and connect with pgAdmin', 'COMPLETED'],
  ['Run database migrations', 'npm run migrate:up in the backend folder', 'COMPLETED'],
  ['Build the Docker images', 'One image for the frontend, one for the backend', 'PENDING'],
  ['Learn Kubernetes basics', 'Deployments, StatefulSets, Services, ConfigMaps, Secrets', 'PENDING'],
];

const client = new pg.Client(pgConfig);
try {
  await client.connect();
  let inserted = 0;
  for (const [title, description, status] of samples) {
    const res = await client.query(
      `INSERT INTO todos (title, description, status)
       SELECT $1::varchar, $2::text, $3::varchar
       WHERE NOT EXISTS (SELECT 1 FROM todos WHERE title = $1::varchar)`,
      [title, description, status],
    );
    inserted += res.rowCount ?? 0;
  }
  console.log(`Seed complete: ${inserted} new todo(s) inserted.`);
} catch (err) {
  console.error(`Seeding failed: ${err.message}`);
  console.error('Did you run "npm run migrate:up" first?');
  process.exitCode = 1;
} finally {
  await client.end();
}
