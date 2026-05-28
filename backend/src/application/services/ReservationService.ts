import { Response } from 'express';
import { Repository } from 'typeorm';
import { Reservation, ReservationStatus } from '../../domain/entities/Reservation';
import { CreateReservationDTO, UpdateReservationDTO, ReservationQueryDTO } from '../../application/dtos/ReservationDTO';

export class ReservationService {
  constructor(private reservationRepository: Repository<Reservation>) {}

  async getAll(query: ReservationQueryDTO): Promise<Reservation[]> {
    const qb = this.reservationRepository.createQueryBuilder('res');
    
    if (query.status) {
      qb.andWhere('res.status = :status', { status: query.status });
    }
    if (query.date) {
      qb.andWhere('res.date = :date', { date: query.date });
    }
    
    qb.orderBy('res.date', 'ASC').addOrderBy('res.time', 'ASC');
    
    return qb.getMany();
  }

  async getById(id: string): Promise<Reservation | null> {
    return this.reservationRepository.findOne({ where: { id } });
  }

  async create(dto: CreateReservationDTO): Promise<Reservation> {
    const reservation = this.reservationRepository.create({
      ...dto,
      guests: dto.guests || 2,
      status: ReservationStatus.PENDING,
    });
    return this.reservationRepository.save(reservation);
  }

  async update(id: string, dto: UpdateReservationDTO): Promise<Reservation> {
    await this.reservationRepository.update(id, dto);
    return (await this.getById(id))!;
  }

  async delete(id: string): Promise<void> {
    await this.reservationRepository.delete(id);
  }
}