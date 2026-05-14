const request = require('supertest');
const app = require('../app');
const mongoose = require('mongoose');

describe('Health Check API', () => {
  afterAll(async () => {
    await mongoose.connection.close();
  });

  it('should return 200 for health check', async () => {
    const res = await request(app).get('/api/v1/health-check');
    expect(res.statusCode).toEqual(200);
    expect(res.body.success).toBe(true);
  });

  it('should return 200 for root API', async () => {
    const res = await request(app).get('/');
    expect(res.statusCode).toEqual(200);
    expect(res.body.success).toBe(true);
  });
});
