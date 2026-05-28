import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { Dish } from '../../domain/entities/Dish';
import { Category } from '../../domain/entities/Category';
import { Reservation } from '../../domain/entities/Reservation';
import { Review } from '../../domain/entities/Review';
import { Contact } from '../../domain/entities/Contact';
import { Order } from '../../domain/entities/Order';
import { OrderItem } from '../../domain/entities/OrderItem';
import { Customer } from '../../domain/entities/Customer';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'admin123',
  database: process.env.DB_NAME || 'Sapori_db',
  synchronize: true,
  logging: process.env.NODE_ENV === 'development',
  entities: [
    Dish,
    Category,
    Reservation,
    Review,
    Contact,
    Order,
    OrderItem,
    Customer
  ],
  migrations: ['src/infrastructure/database/migrations/*.ts'],
  subscribers: [],
});

export async function initializeDatabase(): Promise<void> {
  try {
    await AppDataSource.initialize();
    console.log('✓ Database connected successfully');
  } catch (error) {
    console.error('✗ Database connection failed:', error);
    throw error;
  }
}