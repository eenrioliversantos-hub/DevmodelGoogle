import { Request, Response } from 'express';
import { database } from '../../shared/database/db.js';

export const projectsController = {
  async list(req: Request, res: Response): Promise<void> {
    try {
      const user = (req as any).user;
      if (!user) {
        res.status(401).json({ error: 'Não autorizado.' });
        return;
      }

      const collectionName = `projects_${user.uid}`;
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

      const project = req.body;
      if (!project.id) {
        project.id = `PROJ-${Date.now()}`;
      }

      const collectionName = `projects_${user.uid}`;
      await database.saveDoc(collectionName, project.id, project);

      res.status(201).json(project);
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
      const project = req.body;

      const collectionName = `projects_${user.uid}`;
      const existing = await database.getDoc(collectionName, id);
      if (!existing) {
        res.status(404).json({ error: 'Projeto não encontrado.' });
        return;
      }

      const updated = { ...existing, ...project };
      await database.saveDoc(collectionName, id, updated);

      res.status(200).json(updated);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  },

  async listArtifacts(req: Request, res: Response): Promise<void> {
    try {
      const user = (req as any).user;
      if (!user) {
        res.status(401).json({ error: 'Não autorizado.' });
        return;
      }

      const collectionName = `artifacts_${user.uid}`;
      const list = await database.getCollection(collectionName);
      res.status(200).json(list);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  },

  async updateArtifact(req: Request, res: Response): Promise<void> {
    try {
      const user = (req as any).user;
      if (!user) {
        res.status(401).json({ error: 'Não autorizado.' });
        return;
      }

      const { id } = req.params;
      const artifact = req.body;

      const collectionName = `artifacts_${user.uid}`;
      const existing = await database.getDoc(collectionName, id) || {};
      const updated = { ...existing, ...artifact, id };
      await database.saveDoc(collectionName, id, updated);

      res.status(200).json(updated);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }
};
