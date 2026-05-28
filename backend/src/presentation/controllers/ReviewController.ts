import { Request, Response } from 'express';
import { getRepository } from 'typeorm';
import { Review } from '../../domain/entities/Review';

export class ReviewController {
  async getAll(req: Request, res: Response) {
    try {
      const { dishId } = req.query;
      const where: any = {};
      if (dishId) where.dishId = dishId;
      
      const reviews = await getRepository(Review).find({ 
        where,
        order: { createdAt: 'DESC' }
      });
      res.json({ success: true, data: reviews });
    } catch (error) {
      res.status(500).json({ success: false, error: (error as Error).message });
    }
  }

  async getByDish(req: Request, res: Response) {
    try {
      const reviews = await getRepository(Review).find({ 
        where: { dishId: req.params.dishId },
        order: { createdAt: 'DESC' }
      });
      res.json({ success: true, data: reviews });
    } catch (error) {
      res.status(500).json({ success: false, error: (error as Error).message });
    }
  }

  async create(req: Request, res: Response) {
    try {
      const review = getRepository(Review).create({
        ...req.body,
        isActive: true
      });
      const saved = await getRepository(Review).save(review);
      res.status(201).json({ success: true, data: saved });
    } catch (error) {
      res.status(400).json({ success: false, error: (error as Error).message });
    }
  }
}