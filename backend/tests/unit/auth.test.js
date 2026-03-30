const request = require('supertest');

process.env.NODE_ENV = 'test';
process.env.CANTON_JSON_API_URL = 'http://localhost:7575';

const app = require('../../src/server');
const { initDatabase, pool } = require('../../src/config/database');

const ts = Date.now();
const testUser = {
  username: `testuser_${ts}`,
  email: `test_${ts}@example.com`,
  password: 'password123'
};

async function getToken() {
  // Register a fresh user each time to guarantee a valid token
  const unique = Date.now() + Math.random().toString(36).slice(2);
  const res = await request(app)
    .post('/api/auth/register')
    .send({
      username: `tokenuser_${unique}`,
      email: `tokenuser_${unique}@example.com`,
      password: 'password123'
    });
  if (res.status === 201) return res.body.data.token;
  // Fallback: try login with the original test user
  const loginRes = await request(app)
    .post('/api/auth/login')
    .send({ username: testUser.username, password: testUser.password });
  if (loginRes.body.data) return loginRes.body.data.token;
  throw new Error(`Could not get token: register=${res.status} login=${loginRes.status}`);
}

beforeAll(async () => {
  await initDatabase();
});

afterAll(async () => {
  await pool.end();
});

describe('POST /api/auth/register', () => {
  it('should register a brand new user', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        username: `newuser_${ts}`,
        email: `new_${ts}@example.com`,
        password: 'password123'
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeDefined();
    expect(res.body.data.user.username).toBe(`newuser_${ts}`);
  });

  it('should reject duplicate username', async () => {
    // First register testUser
    await request(app).post('/api/auth/register').send(testUser);
    // Try again - should fail
    const res = await request(app)
      .post('/api/auth/register')
      .send(testUser);

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('should validate required fields', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ username: 'x' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });
});

describe('POST /api/auth/login', () => {
  it('should login with valid credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ username: testUser.username, password: testUser.password });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeDefined();
  });

  it('should reject invalid credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ username: testUser.username, password: 'wrongpassword' });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('should reject non-existent user', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ username: 'nonexistent_user_xyz', password: 'password123' });

    expect(res.status).toBe(401);
  });
});

describe('GET /api/auth/me', () => {
  it('should return current user with valid token', async () => {
    const token = await getToken();
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.username).toBe(testUser.username);
  });

  it('should reject invalid token', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer invalid_token');

    expect(res.status).toBe(401);
  });

  it('should reject missing token', async () => {
    const res = await request(app)
      .get('/api/auth/me');

    expect(res.status).toBe(401);
  });
});

describe('GET /health', () => {
  it('should return health status', async () => {
    const res = await request(app)
      .get('/health');

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.service).toBe('Canton IOU Backend');
    expect(res.body.version).toBe('1.0.0');
  });
});

describe('GET /api', () => {
  it('should return API info with all endpoint groups', async () => {
    const res = await request(app)
      .get('/api');

    expect(res.status).toBe(200);
    expect(res.body.message).toBe('Canton IOU DApp API');
    expect(res.body.endpoints).toBeDefined();
    expect(res.body.endpoints.auth).toBeDefined();
    expect(res.body.endpoints.ious).toBeDefined();
    expect(res.body.endpoints.users).toBeDefined();
  });
});

describe('GET /api/users', () => {
  it('should list users when authenticated', async () => {
    const token = await getToken();
    const res = await request(app)
      .get('/api/users')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
  });

  it('should reject unauthenticated requests', async () => {
    const res = await request(app)
      .get('/api/users');

    expect(res.status).toBe(401);
  });
});

describe('404 handling', () => {
  it('should return 404 for unknown routes', async () => {
    const res = await request(app)
      .get('/api/nonexistent');

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });
});
