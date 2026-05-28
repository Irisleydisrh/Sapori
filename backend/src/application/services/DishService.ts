import { Response } from 'express';
import { DishRepository } from '../../infrastructure/repositories/DishRepository';
import { CreateDishDTO, UpdateDishDTO, DishQueryDTO } from '../../application/dtos/DishDTO';
import { Dish, DishStatus } from '../../domain/entities/Dish';

export class DishService {
  constructor(private dishRepository: DishRepository) {}

  async getAll(query: DishQueryDTO): Promise<Dish[]> {
    return this.dishRepository.findAll(
      query.category,
      query.sort,
      query.maxPrice || 500
    );
  }

  async getById(id: string): Promise<Dish | null> {
    return this.dishRepository.findById(id);
  }

  async getByIds(ids: string[]): Promise<Dish[]> {
    return this.dishRepository.findByIds(ids);
  }

  async create(dto: CreateDishDTO): Promise<Dish> {
    const dish = await this.dishRepository.createDish({
      name: dto.name,
      description: dto.description,
      emoji: dto.emoji,
      price: dto.price,
      calories: dto.calories || 0,
      popularity: dto.popularity || 4.5,
      ingredients: dto.ingredients,
      status: dto.status || DishStatus.ACTIVE,
      categoryId: dto.categoryId,
    });
    return dish;
  }

  async update(id: string, dto: UpdateDishDTO): Promise<Dish> {
    return this.dishRepository.updateDish(id, dto);
  }

  async delete(id: string): Promise<void> {
    await this.dishRepository.deleteDish(id);
  }
}