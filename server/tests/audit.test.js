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

describe('Audit Chain API', () => {
  let user, factor, token, record;

  beforeEach(async () => {
    const passwordHash = await bcrypt.hash('password123', 10);
    
    user = await User.create({
      name: 'Test User',
      email: 'test@example.com',
      passwordHash,
      role: 'maker'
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

    const res = await request(app)
      .post('/api/records')
      .set('Authorization', `Bearer ${token}`)
      .send({
        site: 'Plant A',
        month: '2026-03',
        activityValue: 5000,
        unit: 'litres',
        scope: 1,
        factorId: factor._id.toString()
      });

    record = res.body.data;
  });

  describe('GET /api/records/:id/verify-history', () => {
    it('should verify intact audit chain', async () => {
      const res = await request(app)
        .get(`/api/records/${record._id}/verify-history`)
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data.valid).toBe(true);
      expect(res.body.data.message).toBe('Audit chain is intact');
    });

    it('should detect tampered audit entry', async () => {
      // Get the audit log
      const auditLog = await AuditLog.findOne({ recordId: record._id });
      
      // Tamper with the hash
      auditLog.hash = 'tamperedhash123';
      await auditLog.save();

      const res = await request(app)
        .get(`/api/records/${record._id}/verify-history`)
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data.valid).toBe(false);
      expect(res.body.data.message).toBe('Tampered entry detected');
      expect(res.body.data.tamperedLog).toBeDefined();
    });

    it('should return valid for record with no audit logs', async () => {
      // Create a record without audit logs (direct DB insert)
      const directRecord = await Record.create({
        site: 'Plant B',
        month: '2026-04',
        activityValue: 3000,
        unit: 'litres',
        scope: 1,
        factorSnapshot: {
          factorId: factor._id,
          name: factor.name,
          value: factor.value,
          source: factor.source,
          year: factor.year
        },
        emissionsTco2e: 8.04,
        status: 'DRAFT',
        createdBy: user._id
      });

      const res = await request(app)
        .get(`/api/records/${directRecord._id}/verify-history`)
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data.valid).toBe(true);
      expect(res.body.data.message).toBe('No audit logs found');
    });
  });

  describe('GET /api/records/:id/history', () => {
    it('should return audit history', async () => {
      const res = await request(app)
        .get(`/api/records/${record._id}/history`)
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBe(1);
      expect(res.body.data[0].action).toBe('CREATE');
      expect(res.body.data[0].userId.name).toBe('Test User');
    });
  });
});
