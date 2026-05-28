import { Request, Response } from 'express';
import { getRepository } from 'typeorm';
import { Order } from '../../domain/entities/Order';
import { Contact } from '../../domain/entities/Contact';

export class OrderController {
  async getAll(req: Request, res: Response) {
    try {
      const orders = await getRepository(Order).find({
        order: { createdAt: 'DESC' }
      });
      res.json({ success: true, data: orders });
    } catch (error) {
      res.status(500).json({ success: false, error: (error as Error).message });
    }
  }

  async getById(req: Request, res: Response) {
    try {
      const order = await getRepository(Order).findOne({ where: { id: req.params.id } });
      if (!order) {
        return res.status(404).json({ success: false, error: 'Order not found' });
      }
      res.json({ success: true, data: order });
    } catch (error) {
      res.status(500).json({ success: false, error: (error as Error).message });
    }
  }

  async create(req: Request, res: Response) {
    try {
      const order = getRepository(Order).create(req.body);
      const saved = await getRepository(Order).save(order);
      res.status(201).json({ success: true, data: saved });
    } catch (error) {
      res.status(400).json({ success: false, error: (error as Error).message });
    }
  }

  async update(req: Request, res: Response) {
    try {
      await getRepository(Order).update(req.params.id, req.body);
      const order = await getRepository(Order).findOne({ where: { id: req.params.id } });
      res.json({ success: true, data: order });
    } catch (error) {
      res.status(400).json({ success: false, error: (error as Error).message });
    }
  }
}

export class ContactController {
  async getAll(req: Request, res: Response) {
    try {
      const contacts = await getRepository(Contact).find({
        order: { createdAt: 'DESC' }
      });
      res.json({ success: true, data: contacts });
    } catch (error) {
      res.status(500).json({ success: false, error: (error as Error).message });
    }
  }

  async create(req: Request, res: Response) {
    try {
      const contact = getRepository(Contact).create(req.body);
      const saved = await getRepository(Contact).save(contact);
      res.status(201).json({ success: true, data: saved });
    } catch (error) {
      res.status(400).json({ success: false, error: (error as Error).message });
    }
  }
}