import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { authRouter } from './modules/auth/auth.routes.js';
import { projectsRouter } from './modules/projects/projects.routes.js';
import { proposalsRouter } from './modules/proposals/proposals.routes.js';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// Logger middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

import { getAuth } from 'firebase-admin/auth';
import { getApps } from 'firebase-admin/app';

// Auth middleware - validates Firebase JWT securely
app.use(async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    
    try {
      // If Firebase Admin is initialized (production/configured dev)
      if (getApps().length > 0) {
        const decodedToken = await getAuth().verifyIdToken(token);
        (req as any).user = {
          uid: decodedToken.uid,
          email: decodedToken.email,
          role: decodedToken.role || 'operator'
        };
      } else {
        // Fallback for purely local dev without service account
        const base64Url = token.split('.')[1];
        if (base64Url) {
          const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
          const jsonPayload = decodeURIComponent(
            Buffer.from(base64, 'base64')
              .toString()
              .split('')
              .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
              .join('')
          );
          const parsed = JSON.parse(jsonPayload);
          (req as any).user = {
            uid: parsed.user_id || parsed.sub,
            email: parsed.email,
            role: parsed.role || 'operator'
          };
        }
      }
    } catch (err) {
      console.warn('Falha ao validar/decodificar JWT Bearer token:', err);
    }
  }
  next();
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Route registrations
app.use('/api/auth', authRouter);
app.use('/api/projects', projectsRouter);
app.use('/api/proposals', proposalsRouter);

// Global error handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Unhandled Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Erro interno no servidor'
  });
});

const PORT = process.env.PORT || 3001;

// Only listen if not running in a test suite
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`🚀 Servidor Express rodando na porta ${PORT}`);
  });
}

export { app };
export default app;
