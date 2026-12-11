import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// Replace the repository (the only layer that talks to PostgreSQL) with an in-memory fake,
// so these tests exercise routes, validation, controllers, services and error handling.
vi.mock('../src/repositories/todo.repository', () => {
  const store = new Map<string, any>();
  let counter = 0;
  const uuid = () => `00000000-0000-4000-8000-${String(++counter).padStart(12, '0')}`;
  return {
    __reset: () => {
      store.clear();
      counter = 0;
    },
    findAll: async (status?: string) =>
      [...store.values()].filter((t) => !status || t.status === status),
    findById: async (id: string) => store.get(id) ?? null,
    create: async (input: any) => {
      const now = new Date();
      const todo = {
        id: uuid(),
        title: input.title,
        description: input.description ?? null,
        status: input.status ?? 'PENDING',
        created_at: now,
        updated_at: now,
      };
      store.set(todo.id, todo);
      return todo;
    },
    update: async (id: string, input: any) => {
      const existing = store.get(id);
      if (!existing) return null;
      const updated = { ...existing, ...input, updated_at: new Date() };
      store.set(id, updated);
      return updated;
    },
    remove: async (id: string) => store.delete(id),
  };
});

vi.mock('../src/config/database', () => ({
  checkConnection: vi.fn().mockResolvedValue(undefined),
}));

import { createApp } from '../src/app';
import * as repo from '../src/repositories/todo.repository';

const app = createApp();
const MISSING_ID = '99999999-9999-4999-8999-999999999999';

beforeEach(() => {
  (repo as any).__reset();
});

describe('health', () => {
  it('GET /health returns ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('GET /health/ready checks the database', async () => {
    const res = await request(app).get('/health/ready');
    expect(res.status).toBe(200);
    expect(res.body.database).toBe('up');
  });
});

describe('todos CRUD', () => {
  it('creates a todo (201) with PENDING default and trims the title', async () => {
    const res = await request(app).post('/api/todos').send({ title: '  Buy milk  ' });
    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({ title: 'Buy milk', status: 'PENDING', description: null });
  });

  it('rejects a todo without a title (400)', async () => {
    const res = await request(app).post('/api/todos').send({ description: 'no title' });
    expect(res.status).toBe(400);
    expect(res.body.error.message).toBe('Validation failed');
  });

  it('rejects an invalid status (400)', async () => {
    const res = await request(app).post('/api/todos').send({ title: 'x', status: 'DONE' });
    expect(res.status).toBe(400);
  });

  it('rejects malformed JSON (400)', async () => {
    const res = await request(app)
      .post('/api/todos')
      .set('Content-Type', 'application/json')
      .send('{"title":');
    expect(res.status).toBe(400);
  });

  it('lists todos and filters by status', async () => {
    await request(app).post('/api/todos').send({ title: 'A' });
    await request(app).post('/api/todos').send({ title: 'B', status: 'COMPLETED' });

    const all = await request(app).get('/api/todos');
    expect(all.status).toBe(200);
    expect(all.body.data).toHaveLength(2);

    const done = await request(app).get('/api/todos?status=COMPLETED');
    expect(done.body.data).toHaveLength(1);
    expect(done.body.data[0].title).toBe('B');

    const bad = await request(app).get('/api/todos?status=NOPE');
    expect(bad.status).toBe(400);
  });

  it('gets a single todo, 404 when missing, 400 for a bad id', async () => {
    const created = await request(app).post('/api/todos').send({ title: 'Find me' });
    const id = created.body.data.id;

    const ok = await request(app).get(`/api/todos/${id}`);
    expect(ok.status).toBe(200);
    expect(ok.body.data.title).toBe('Find me');

    expect((await request(app).get(`/api/todos/${MISSING_ID}`)).status).toBe(404);
    expect((await request(app).get('/api/todos/not-a-uuid')).status).toBe(400);
  });

  it('updates a todo (PUT) and rejects an empty update', async () => {
    const { body } = await request(app).post('/api/todos').send({ title: 'Old' });
    const id = body.data.id;

    const res = await request(app).put(`/api/todos/${id}`).send({ title: 'New', description: 'Details' });
    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ title: 'New', description: 'Details' });

    expect((await request(app).put(`/api/todos/${id}`).send({})).status).toBe(400);
    expect((await request(app).put(`/api/todos/${MISSING_ID}`).send({ title: 'x' })).status).toBe(404);
  });

  it('marks a todo completed and pending again (PATCH /:id/status)', async () => {
    const { body } = await request(app).post('/api/todos').send({ title: 'Toggle' });
    const id = body.data.id;

    const done = await request(app).patch(`/api/todos/${id}/status`).send({ status: 'COMPLETED' });
    expect(done.status).toBe(200);
    expect(done.body.data.status).toBe('COMPLETED');

    const pending = await request(app).patch(`/api/todos/${id}/status`).send({ status: 'PENDING' });
    expect(pending.body.data.status).toBe('PENDING');

    expect((await request(app).patch(`/api/todos/${id}/status`).send({ status: 'x' })).status).toBe(400);
  });

  it('deletes a todo (204) and then returns 404', async () => {
    const { body } = await request(app).post('/api/todos').send({ title: 'Bye' });
    const id = body.data.id;

    expect((await request(app).delete(`/api/todos/${id}`)).status).toBe(204);
    expect((await request(app).delete(`/api/todos/${id}`)).status).toBe(404);
  });

  it('returns 404 JSON for unknown routes', async () => {
    const res = await request(app).get('/nope');
    expect(res.status).toBe(404);
  });
});
