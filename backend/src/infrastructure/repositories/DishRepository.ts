import { Repository } from 'typeorm';
import { Dish } from '../../domain/entities/Dish';

export interface IDishRepository {
  findAll(category?: string, sort?: string, maxPrice?: number): Promise<Dish[]>;
  findById(id: string): Promise<Dish | null>;
  findByIds(ids: string[]): Promise<Dish[]>;
  createDish(dish: Partial<Dish>): Promise<Dish>;
  updateDish(id: string, dish: Partial<Dish>): Promise<Dish>;
  deleteDish(id: string): Promise<void>;
}

export class DishRepository implements IDishRepository {
  constructor(private readonly repository: Repository<Dish>) {}

  async findAll(category?: string, sort: string = 'default', maxPrice: number = 500): Promise<Dish[]> {
    const query = this.repository.createQueryBuilder('dish')
      .where('dish.status = :status', { status: 'active' })
      .andWhere('dish.price <= :maxPrice', { maxPrice });

    if (category && category !== 'all') {
      query.andWhere('dish.categoryId = :category', { category });
    }

    switch (sort) {
      case 'price-asc':
        query.orderBy('dish.price', 'ASC');
        break;
      case 'price-desc':
        query.orderBy('dish.price', 'DESC');
        break;
      case 'popular':
        query.orderBy('dish.popularity', 'DESC');
        break;
      case 'calories':
        query.orderBy('dish.calories', 'ASC');
        break;
      default:
        query.orderBy('dish.createdAt', 'DESC');
    }

    return query.getMany();
  }

  async findById(id: string): Promise<Dish | null> {
    return this.repository.findOne({ 
      where: { id },
      relations: ['category']
    });
  }

  async findByIds(ids: string[]): Promise<Dish[]> {
    return this.repository.findBy(ids.map(id => ({ id })));
  }

  async createDish(dish: Partial<Dish>): Promise<Dish> {
    const newDish = this.repository.create(dish);
    return this.repository.save(newDish);
  }

  async updateDish(id: string, dish: Partial<Dish>): Promise<Dish> {
    await this.repository.update(id, dish);
    return (await this.findById(id))!;
  }

  async deleteDish(id: string): Promise<void> {
    await this.repository.delete(id);
  }
}