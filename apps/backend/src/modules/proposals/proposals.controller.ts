import { Request, Response } from 'express';
import { database } from '../../shared/database/db.js';

export const proposalsController = {
  async list(req: Request, res: Response): Promise<void> {
    try {
      const user = (req as any).user;
      if (!user) {
        res.status(401).json({ error: 'Não autorizado.' });
        return;
      }

      const collectionName = `proposals_${user.uid}`;
      const list = await database.getCollection(collectionName);
      res.status(200).json(list);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  },

  async create(req: Request, res: Response): Promise<void> {
    try {
      const user = (req as any).user;
      if (!user) {
        res.status(401).json({ error: 'Não autorizado.' });
        return;
      }

      const proposal = req.body;
      if (!proposal.id) {
        proposal.id = `PROP-${Date.now()}`;
      }

      const collectionName = `proposals_${user.uid}`;
      await database.saveDoc(collectionName, proposal.id, proposal);

      res.status(201).json(proposal);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  },

  async update(req: Request, res: Response): Promise<void> {
    try {
      const user = (req as any).user;
      if (!user) {
        res.status(401).json({ error: 'Não autorizado.' });
        return;
      }

      const { id } = req.params;
      const proposal = req.body;

      const collectionName = `proposals_${user.uid}`;
      const existing = await database.getDoc(collectionName, id);
      if (!existing) {
        res.status(404).json({ error: 'Proposta não encontrada.' });
        return;
      }

      const updated = { ...existing, ...proposal };
      await database.saveDoc(collectionName, id, updated);

      res.status(200).json(updated);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }
};
