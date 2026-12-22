import request from 'supertest';
import app from '../src/app.js';
import bcrypt from 'bcrypt';
import { User, EmissionFactor, Record, AuditLog } from '../src/models/index.js';
import jwt from 'jsonwebtoken';

const createToken = (user) => {
  return jwt.sign(
    { userId: user._id, role: user.role },
    'super-secret-jwt-key-for-development-only-change-in-production',
    { expiresIn: '7d' }
  );
};

describe('Record API', () => {
  let maker, checker, factor, makerToken, checkerToken;

  beforeEach(async () => {
    const passwordHash = await bcrypt.hash('password123', 10);
    
    maker = await User.create({
      name: 'Maker User',
      email: 'maker@example.com',
      passwordHash,
      role: 'maker'
    });

    checker = await User.create({
      name: 'Checker User',
      email: 'checker@example.com',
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

    makerToken = createToken(maker);
    checkerToken = createToken(checker);
  });

  describe('POST /api/records', () => {
    it('should create a record and snapshot the factor', async () => {
      const res = await request(app)
        .post('/api/records')
        .set('Authorization', `Bearer ${makerToken}`)
        .send({
          site: 'Plant A',
          month: '2026-03',
          activityValue: 5000,
          unit: 'litres',
          scope: 1,
          factorId: factor._id.toString()
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.emissionsTco2e).toBeCloseTo(13.4, 1);
      expect(res.body.data.factorSnapshot.name).toBe('Diesel');
      expect(res.body.data.factorSnapshot.value).toBe(2.68);

      // Verify audit log was created
      const auditLogs = await AuditLog.find({ recordId: res.body.data._id });
      expect(auditLogs.length).toBe(1);
      expect(auditLogs[0].action).toBe('CREATE');
    });

    it('should return 403 for non-maker', async () => {
      const res = await request(app)
        .post('/api/records')
        .set('Authorization', `Bearer ${checkerToken}`)
        .send({
          site: 'Plant A',
          month: '2026-03',
          activityValue: 5000,
          unit: 'litres',
          scope: 1,
          factorId: factor._id.toString()
        });

      expect(res.status).toBe(403);
    });
  });

  describe('PATCH /api/records/:id/review', () => {
    it('should return 403 when checker tries to approve own record', async () => {
      // Create a record by the checker
      const record = await Record.create({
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
        status: 'SUBMITTED',
        createdBy: checker._id
      });

      const res = await request(app)
        .patch(`/api/records/${record._id}/review`)
        .set('Authorization', `Bearer ${checkerToken}`)
        .send({ action: 'approve', comment: 'Looks good' });

      expect(res.status).toBe(403);
      expect(res.body.message).toBe('Cannot review your own record');
    });

    it('should return 409 on double review', async () => {
      const record = await Record.create({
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
        status: 'SUBMITTED',
        createdBy: maker._id
      });

      // First review
      await request(app)
        .patch(`/api/records/${record._id}/review`)
        .set('Authorization', `Bearer ${checkerToken}`)
        .send({ action: 'approve', comment: 'Approved' });

      // Second review
      const res = await request(app)
        .patch(`/api/records/${record._id}/review`)
        .set('Authorization', `Bearer ${checkerToken}`)
        .send({ action: 'approve', comment: 'Approved again' });

      expect(res.status).toBe(409);
      expect(res.body.message).toBe('Record has already been reviewed');
    });

    it('should return 400 when rejection lacks comment', async () => {
      const record = await Record.create({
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
        status: 'SUBMITTED',
        createdBy: maker._id
      });

      const res = await request(app)
        .patch(`/api/records/${record._id}/review`)
        .set('Authorization', `Bearer ${checkerToken}`)
        .send({ action: 'reject', comment: '' });

      expect(res.status).toBe(400);
    });
  });

  describe('PUT /api/records/:id', () => {
    it('should return 403 when trying to edit approved record', async () => {
      const record = await Record.create({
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
        createdBy: maker._id,
        reviewedBy: checker._id
      });

      const res = await request(app)
        .put(`/api/records/${record._id}`)
        .set('Authorization', `Bearer ${makerToken}`)
        .send({ activityValue: 6000 });

      expect(res.status).toBe(403);
      expect(res.body.message).toBe('Cannot edit submitted or approved records');
    });
  });
});
