const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const { createApp } = require('../src/app');
const Note = require('../src/models/Note');

let mongo;
const app = createApp();

beforeAll(async () => {
  // Set TEST_MONGODB_URI to run against a real MongoDB (e.g. in CI); otherwise an in-memory one is started.
  if (process.env.TEST_MONGODB_URI) {
    await mongoose.connect(process.env.TEST_MONGODB_URI);
  } else {
    mongo = await MongoMemoryServer.create();
    await mongoose.connect(mongo.getUri());
  }
});

afterEach(async () => {
  await Note.deleteMany({});
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  if (mongo) await mongo.stop();
});

describe('GET /api/health', () => {
  it('returns ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true });
  });
});

describe('POST /api/notes', () => {
  it('creates a note and returns it with an id', async () => {
    const res = await request(app).post('/api/notes').send({ title: '  Groceries  ', body: 'milk' });
    expect(res.status).toBe(201);
    expect(res.body.id).toBeDefined();
    expect(res.body._id).toBeUndefined();
    expect(res.body.title).toBe('Groceries'); // trimmed
    expect(res.body.pinned).toBe(false);
  });

  it('rejects a missing title with 400', async () => {
    const res = await request(app).post('/api/notes').send({ body: 'no title' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/Title is required/);
  });

  it('rejects a title over 120 characters', async () => {
    const res = await request(app).post('/api/notes').send({ title: 'x'.repeat(121) });
    expect(res.status).toBe(400);
  });

  it('rejects malformed JSON', async () => {
    const res = await request(app)
      .post('/api/notes')
      .set('Content-Type', 'application/json')
      .send('{"title": ');
    expect(res.status).toBe(400);
  });
});

describe('GET /api/notes', () => {
  it('lists pinned notes first', async () => {
    await Note.create({ title: 'Normal' });
    await Note.create({ title: 'Pinned', pinned: true });
    const res = await request(app).get('/api/notes');
    expect(res.status).toBe(200);
    expect(res.body.map((n) => n.title)).toEqual(['Pinned', 'Normal']);
  });

  it('searches title and body, case-insensitive', async () => {
    await Note.create({ title: 'Meeting notes', body: 'Discuss budget' });
    await Note.create({ title: 'Shopping', body: 'eggs' });
    const res = await request(app).get('/api/notes').query({ q: 'BUDGET' });
    expect(res.body).toHaveLength(1);
    expect(res.body[0].title).toBe('Meeting notes');
  });

  it('treats regex characters in search as plain text', async () => {
    await Note.create({ title: 'a.b' });
    await Note.create({ title: 'axb' });
    const res = await request(app).get('/api/notes').query({ q: 'a.b' });
    expect(res.body).toHaveLength(1);
  });
});

describe('PATCH /api/notes/:id', () => {
  it('updates allowed fields only', async () => {
    const note = await Note.create({ title: 'Old' });
    const res = await request(app)
      .patch(`/api/notes/${note.id}`)
      .send({ title: 'New', pinned: true, createdAt: '2000-01-01' });
    expect(res.status).toBe(200);
    expect(res.body.title).toBe('New');
    expect(res.body.pinned).toBe(true);
    expect(new Date(res.body.createdAt).getFullYear()).not.toBe(2000);
  });

  it('runs validators on update', async () => {
    const note = await Note.create({ title: 'Ok' });
    const res = await request(app).patch(`/api/notes/${note.id}`).send({ title: '' });
    expect(res.status).toBe(400);
  });

  it('returns 404 for a missing note', async () => {
    const res = await request(app)
      .patch(`/api/notes/${new mongoose.Types.ObjectId()}`)
      .send({ title: 'x' });
    expect(res.status).toBe(404);
  });

  it('returns 400 for an invalid id', async () => {
    const res = await request(app).patch('/api/notes/not-an-id').send({ title: 'x' });
    expect(res.status).toBe(400);
  });
});

describe('DELETE /api/notes/:id', () => {
  it('deletes a note', async () => {
    const note = await Note.create({ title: 'Bye' });
    const res = await request(app).delete(`/api/notes/${note.id}`);
    expect(res.status).toBe(204);
    expect(await Note.countDocuments()).toBe(0);
  });

  it('returns 404 when the note does not exist', async () => {
    const res = await request(app).delete(`/api/notes/${new mongoose.Types.ObjectId()}`);
    expect(res.status).toBe(404);
  });
});
