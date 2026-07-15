import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from './app.js';
import { database } from './shared/database/db.js';

describe('Express Backend API Integration Tests', () => {
  beforeEach(() => {
    database.resetMemoryDb();
  });

  describe('GET /health', () => {
    it('should return 200 OK and health status', async () => {
      const res = await request(app).get('/health');
      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('status', 'ok');
      expect(res.body).toHaveProperty('timestamp');
    });
  });

  describe('Protected Routes', () => {
    it('should return 401 Unauthorized for projects without Bearer token', async () => {
      const res = await request(app).get('/api/projects');
      expect(res.status).toBe(401);
    });

    it('should return 200 and list projects when Bearer token is provided', async () => {
      const res = await request(app)
        .get('/api/projects')
        .set('Authorization', 'Bearer mock-operator');
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });

    it('should allow creating a new project via POST /api/projects', async () => {
      const newProj = {
        name: 'Projeto de Teste Backend',
        description: 'Criado durante testes integrados',
        client: 'Cliente de Teste'
      };

      const res = await request(app)
        .post('/api/projects')
        .set('Authorization', 'Bearer mock-operator')
        .send(newProj);

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('id');
      expect(res.body.name).toBe(newProj.name);
    });
  });
});
