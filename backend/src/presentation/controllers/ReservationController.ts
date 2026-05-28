import { Request, Response } from 'express';
import { getRepository } from 'typeorm';
import { Reservation, ReservationStatus } from '../../domain/entities/Reservation';

export class ReservationController {
  async getAll(req: Request, res: Response) {
    try {
      const { status, date } = req.query;
      const qb = getRepository(Reservation).createQueryBuilder('res');
      
      if (status) qb.andWhere('res.status = :status', { status });
      if (date) qb.andWhere('res.date = :date', { date });
      
      qb.orderBy('res.date', 'ASC').addOrderBy('res.time', 'ASC');
      
      const reservations = await qb.getMany();
      res.json({ success: true, data: reservations });
    } catch (error) {
      res.status(500).json({ success: false, error: (error as Error).message });
    }
  }

  async getById(req: Request, res: Response) {
    try {
      const reservation = await getRepository(Reservation).findOne({ 
        where: { id: req.params.id }
      });
      if (!reservation) {
        return res.status(404).json({ success: false, error: 'Reservation not found' });
      }
      res.json({ success: true, data: reservation });
    } catch (error) {
      res.status(500).json({ success: false, error: (error as Error).message });
    }
  }

  async create(req: Request, res: Response) {
    try {
      const reservation = getRepository(Reservation).create({
        ...req.body,
        guests: req.body.guests || 2,
        status: ReservationStatus.PENDING
      });
      const saved = await getRepository(Reservation).save(reservation);
      res.status(201).json({ success: true, data: saved });
    } catch (error) {
      res.status(400).json({ success: false, error: (error as Error).message });
    }
  }

  async update(req: Request, res: Response) {
    try {
      await getRepository(Reservation).update(req.params.id, req.body);
      const reservation = await getRepository(Reservation).findOne({ 
        where: { id: req.params.id }
      });
      res.json({ success: true, data: reservation });
    } catch (error) {
      res.status(400).json({ success: false, error: (error as Error).message });
    }
  }

  async delete(req: Request, res: Response) {
    try {
      await getRepository(Reservation).delete(req.params.id);
      res.json({ success: true, message: 'Reservation deleted' });
    } catch (error) {
      res.status(400).json({ success: false, error: (error as Error).message });
    }
  }
}