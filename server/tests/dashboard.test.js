import request from 'supertest';
import app from '../src/app.js';
import bcrypt from 'bcrypt';
import { User, EmissionFactor, Record } from '../src/models/index.js';
import jwt from 'jsonwebtoken';

const createToken = (user) => {
  return jwt.sign(
    { userId: user._id, role: user.role },
    'super-secret-jwt-key-for-development-only-change-in-production',
    { expiresIn: '7d' }
  );
};

describe('Dashboard API', () => {
  let user, factor, token;

  beforeEach(async () => {
    const passwordHash = await bcrypt.hash('password123', 10);
    
    user = await User.create({
      name: 'Test User',
      email: 'test@example.com',
      passwordHash,
      role: 'checker'
    });

    factor = await EmissionFactor.create({
      name: 'Diesel',
      unit: 'litres',
      value: 2.68,
      scope: 1,
      source: 'DEFRA',
      year: 2024
    });

    token = createToken(user);
  });

  describe('GET /api/dashboard/summary', () => {
    it('should exclude non-approved records from dashboard', async () => {
      // Create approved record
      await Record.create({
        site: 'Plant A',
        month: '2026-03',
        activityValue: 5000,
        unit: 'litres',
        scope: 1,
        factorSnapshot: {
          factorId: factor._id,
          name: factor.name,
          value: factor.value,
          source: factor.source,
          year: factor.year
        },
        emissionsTco2e: 13.4,
        status: 'APPROVED',
        createdBy: user._id,
        reviewedBy: user._id
      });

      // Create draft record (should be excluded)
      await Record.create({
        site: 'Plant A',
        month: '2026-03',
        activityValue: 10000,
        unit: 'litres',
        scope: 1,
        factorSnapshot: {
          factorId: factor._id,
          name: factor.name,
          value: factor.value,
          source: factor.source,
          year: factor.year
        },
        emissionsTco2e: 26.8,
        status: 'DRAFT',
        createdBy: user._id
      });

      // Create submitted record (should be excluded)
      await Record.create({
        site: 'Plant A',
        month: '2026-03',
        activityValue: 8000,
        unit: 'litres',
        scope: 1,
        factorSnapshot: {
          factorId: factor._id,
          name: factor.name,
          value: factor.value,
          source: factor.source,
          year: factor.year
        },
        emissionsTco2e: 21.44,
        status: 'SUBMITTED',
        createdBy: user._id
      });

      const res = await request(app)
        .get('/api/dashboard/summary')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data.totalRecords).toBe(1);
      expect(res.body.data.totalEmissions).toBeCloseTo(13.4, 1);
    });

    it('should return zero values when no approved records exist', async () => {
      const res = await request(app)
        .get('/api/dashboard/summary')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data.totalRecords).toBe(0);
      expect(res.body.data.totalEmissions).toBe(0);
    });
  });
});
