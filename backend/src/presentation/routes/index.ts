import { Router } from 'express';
import { DishController } from '../controllers/DishController';
import { ReservationController } from '../controllers/ReservationController';
import { ReviewController } from '../controllers/ReviewController';
import { OrderController } from '../controllers/OrderController';
import { ContactController } from '../controllers/OrderController';

export function setupRoutes(
  dishController: DishController,
  reservationController: ReservationController,
  reviewController: ReviewController,
  orderController: OrderController,
  contactController: ContactController
): Router {
  const router = Router();

  // Dishes
  router.get('/dishes', dishController.getAll.bind(dishController));
  router.get('/dishes/:id', dishController.getById.bind(dishController));
  router.post('/dishes', dishController.create.bind(dishController));
  router.put('/dishes/:id', dishController.update.bind(dishController));
  router.delete('/dishes/:id', dishController.delete.bind(dishController));

  // Reservations
  router.get('/reservations', reservationController.getAll.bind(reservationController));
  router.get('/reservations/:id', reservationController.getById.bind(reservationController));
  router.post('/reservations', reservationController.create.bind(reservationController));
  router.put('/reservations/:id', reservationController.update.bind(reservationController));
  router.delete('/reservations/:id', reservationController.delete.bind(reservationController));

  // Reviews
  router.get('/reviews', reviewController.getAll.bind(reviewController));
  router.get('/reviews/dish/:dishId', reviewController.getByDish.bind(reviewController));
  router.post('/reviews', reviewController.create.bind(reviewController));

  // Orders
  router.get('/orders', orderController.getAll.bind(orderController));
  router.get('/orders/:id', orderController.getById.bind(orderController));
  router.post('/orders', orderController.create.bind(orderController));
  router.put('/orders/:id', orderController.update.bind(orderController));

  // Contacts
  router.get('/contacts', contactController.getAll.bind(contactController));
  router.post('/contacts', contactController.create.bind(contactController));

  // Health check
  router.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  return router;
}