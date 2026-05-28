import { Request, Response } from 'express';
import { DishService } from '../../application/services/DishService';
import { CreateDishDTO, UpdateDishDTO, DishQueryDTO } from '../../application/dtos/DishDTO';

export class DishController {
  constructor(private dishService: DishService) {}

  async getAll(req: Request, res: Response) {
    try {
      const { category, sort, maxPrice } = req.query;
      const dishes = await this.dishService.getAll({
        category: category as string,
        sort: sort as string,
        maxPrice: maxPrice ? parseInt(maxPrice as string) : undefined
      });
      res.json({ success: true, data: dishes });
    } catch (error) {
      res.status(500).json({ success: false, error: (error as Error).message });
    }
  }

  async getById(req: Request, res: Response) {
    try {
      const dish = await this.dishService.getById(req.params.id);
      if (!dish) {
        return res.status(404).json({ success: false, error: 'Dish not found' });
      }
      res.json({ success: true, data: dish });
    } catch (error) {
      res.status(500).json({ success: false, error: (error as Error).message });
    }
  }

  async create(req: Request, res: Response) {
    try {
      const dish = await this.dishService.create(req.body as CreateDishDTO);
      res.status(201).json({ success: true, data: dish });
    } catch (error) {
      res.status(400).json({ success: false, error: (error as Error).message });
    }
  }

  async update(req: Request, res: Response) {
    try {
      const dish = await this.dishService.update(req.params.id, req.body as UpdateDishDTO);
      res.json({ success: true, data: dish });
    } catch (error) {
      res.status(400).json({ success: false, error: (error as Error).message });
    }
  }

  async delete(req: Request, res: Response) {
    try {
      await this.dishService.delete(req.params.id);
      res.json({ success: true, message: 'Dish deleted' });
    } catch (error) {
      res.status(400).json({ success: false, error: (error as Error).message });
    }
  }
}