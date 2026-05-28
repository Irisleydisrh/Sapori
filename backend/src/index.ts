import 'reflect-metadata';
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { AppDataSource, initializeDatabase } from './infrastructure/database/data-source';
import { setupRoutes } from './presentation/routes';
import { DishController } from './presentation/controllers/DishController';
import { ReservationController } from './presentation/controllers/ReservationController';
import { ReviewController } from './presentation/controllers/ReviewController';
import { OrderController, ContactController } from './presentation/controllers/OrderController';
import { Category } from './domain/entities/Category';
import { Dish } from './domain/entities/Dish';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

async function seedInitialData() {
  const categoryRepo = AppDataSource.getRepository(Category);
  const categoryCount = await categoryRepo.count();
  
  if (categoryCount === 0) {
    console.log('Seeding initial categories...');
    const categories = [
      { name: 'antipasti', description: 'Entrantes italianos', order: 1 },
      { name: 'pasta', description: 'Pasta fresca hecho en casa', order: 2 },
      { name: 'pizza', description: 'Pizzas al horno de leña', order: 3 },
      { name: 'dolci', description: 'Postres italianos', order: 4 },
      { name: 'bevande', description: 'Bebidas tradicionales', order: 5 },
    ];
    
    for (const cat of categories) {
      await categoryRepo.save(categoryRepo.create(cat));
    }
    console.log('✓ Categories seeded');
  }
}

async function start() {
  try {
    await initializeDatabase();
    await seedInitialData();
    
    const dishController = new DishController({
      getAll: async () => AppDataSource.getRepository(Dish).find(),
      getById: async (id: string) => AppDataSource.getRepository(Dish).findOne({ where: { id } })
    } as any);
    
    const reservationController = new ReservationController();
    const reviewController = new ReviewController();
    const orderController = new OrderController();
    const contactController = new ContactController();
    
    app.use('/api', setupRoutes(
      dishController,
      reservationController,
      reviewController,
      orderController,
      contactController
    ));
    
    app.listen(PORT, () => {
      console.log(`\n🚀 Sapori Backend running on http://localhost:${PORT}`);
      console.log(`   API: http://localhost:${PORT}/api`);
      console.log(`   Health: http://localhost:${PORT}/api/health\n`);
    });
    
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

start();