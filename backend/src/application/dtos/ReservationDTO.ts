import { IsString, IsEmail, IsOptional, IsNumber, Min, Max, IsEnum } from 'class-validator';
import { ReservationStatus } from '../../domain/entities/Reservation';

export class CreateReservationDTO {
  @IsString()
  customerName!: string;

  @IsEmail()
  email!: string;

  @IsString()
  phone!: string;

  @IsString()
  date!: string;

  @IsString()
  time!: string;

  @IsNumber()
  @Min(1)
  @Max(12)
  @IsOptional()
  guests?: number;

  @IsString()
  @IsOptional()
  notes?: string;
}

export class UpdateReservationDTO {
  @IsString()
  @IsOptional()
  customerName?: string;

  @IsEmail()
  @IsOptional()
  email?: string;

  @IsString()
  @IsOptional()
  phone?: string;

  @IsString()
  @IsOptional()
  date?: string;

  @IsString()
  @IsOptional()
  time?: string;

  @IsNumber()
  @Min(1)
  @Max(12)
  @IsOptional()
  guests?: number;

  @IsEnum(ReservationStatus)
  @IsOptional()
  status?: ReservationStatus;
}

export class ReservationQueryDTO {
  @IsString()
  @IsOptional()
  status?: string;

  @IsString()
  @IsOptional()
  date?: string;

  @IsNumber()
  @Min(0)
  @IsOptional()
  page?: number;

  @IsNumber()
  @Min(1)
  @Max(50)
  @IsOptional()
  limit?: number;
}