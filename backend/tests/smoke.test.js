process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'smoke_test_secret_123';

const request = require('supertest');
const app = require('../app');

describe('Career 360 AI - API Smoke & Security Tests', () => {
  test('GET /api/health returns healthy status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.status).toBe('healthy');
    expect(res.body.service).toBe('Career 360 AI API');
  });

  test('Unknown route returns 404 JSON error', async () => {
    const res = await request(app).get('/api/does-not-exist');
    expect(res.statusCode).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('Route not found');
  });

  test('Protected student endpoints reject unauthenticated requests with 401', async () => {
    const protectedEndpoints = [
      '/api/auth/me',
      '/api/users/profile',
      '/api/skill-assessment/gap',
      '/api/quizzes',
      '/api/quiz-attempts',
      '/api/roadmaps/my',
      '/api/resources',
      '/api/resumes',
      '/api/resume-analysis',
      '/api/interviews',
      '/api/jobs',
      '/api/job-applications',
      '/api/dashboard/student',
      '/api/notifications',
    ];

    for (const url of protectedEndpoints) {
      const res = await request(app).get(url);
      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
    }
  });

  test('Admin endpoints reject unauthenticated requests with 401', async () => {
    const adminEndpoints = [
      '/api/admin/analytics',
      '/api/admin/students',
      '/api/admin/careers',
      '/api/admin/quizzes',
      '/api/admin/jobs',
    ];

    for (const url of adminEndpoints) {
      const res = await request(app).get(url);
      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
    }
  });

  test('Invalid JWT token is rejected with 401', async () => {
    const res = await request(app)
      .get('/api/dashboard/student')
      .set('Authorization', 'Bearer invalid.jwt.token');
    expect(res.statusCode).toBe(401);
    expect(res.body.success).toBe(false);
  });

  test('POST /api/auth/register validates required fields', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'A',
      email: 'not-an-email',
      password: '123',
    });
    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.code).toBe('VALIDATION_ERROR');
  });

  test('POST /api/auth/login validates required fields', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'bad-email',
    });
    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test('POST /api/users/select-career rejects unauthenticated request', async () => {
    const res = await request(app).put('/api/users/select-career').send({
      careerId: '507f1f77bcf86cd799439011',
    });
    expect(res.statusCode).toBe(401);
  });
});
