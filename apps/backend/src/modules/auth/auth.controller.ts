import { Request, Response } from 'express';
import { database } from '../../shared/database/db.js';
import type { UserProfile } from './auth.types.js';

export const authController = {
  async verify(req: Request, res: Response): Promise<void> {
    try {
      const user = (req as any).user;
      if (!user) {
        res.status(401).json({ error: 'Não autorizado. JWT Bearer token ausente ou inválido.' });
        return;
      }

      const { displayName, role } = req.body;

      // Busca o perfil atual no banco
      let profile = await database.getDoc<UserProfile>('users', user.uid);
      
      // Se não existe ou precisa ser atualizado pelo request body, faz upsert
      if (!profile || displayName) {
        profile = {
          uid: user.uid,
          email: user.email || '',
          displayName: displayName || profile?.displayName || user.email?.split('@')[0] || 'Usuário',
          role: role || profile?.role || 'operator',
          createdAt: profile?.createdAt || new Date().toISOString()
        };

        await database.saveDoc('users', user.uid, profile);
      }

      res.status(200).json(profile);
    } catch (err: any) {
      console.error('Erro no authController.verify:', err);
      res.status(500).json({ error: err.message });
    }
  }
};
