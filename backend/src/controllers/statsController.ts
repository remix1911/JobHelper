import { Request, Response } from 'express';
import { dbService } from '../utils/database';

export const statsController = {
  getDashboardStats: (req: Request, res: Response) => {
    try {
      const stats = dbService.getStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: String(error) });
    }
  }
};