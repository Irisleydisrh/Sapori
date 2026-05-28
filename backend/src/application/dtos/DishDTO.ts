import { IsString, IsNumber, IsOptional, IsArray, Min, Max, IsEnum } from 'class-validator';
import { DishStatus } from '../../domain/entities/Dish';

export class CreateDishDTO {
  @IsString()
  name!: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  emoji!: string;

  @IsNumber()
  @Min(0)
  price!: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  calories?: number;

  @IsNumber()
  @Min(0)
  @Max(5)
  @IsOptional()
  popularity?: number;

  @IsArray()
  @IsOptional()
  ingredients?: string[];

  @IsEnum(DishStatus)
  @IsOptional()
  status?: DishStatus;

  @IsString()
  @IsOptional()
  categoryId?: string;
}

export class UpdateDishDTO {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  emoji?: string;

  @IsNumber()
  @Min(0)
  @IsOptional()
  price?: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  calories?: number;

  @IsNumber()
  @Min(0)
  @Max(5)
  @IsOptional()
  popularity?: number;

  @IsArray()
  @IsOptional()
  ingredients?: string[];

  @IsEnum(DishStatus)
  @IsOptional()
  status?: DishStatus;
}

export class DishQueryDTO {
  @IsString()
  @IsOptional()
  category?: string;

  @IsString()
  @IsOptional()
  sort?: string;

  @IsNumber()
  @Min(0)
  @IsOptional()
  maxPrice?: number;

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