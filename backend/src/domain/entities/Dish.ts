import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Category } from './Category';

export enum DishStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  OUT_OF_STOCK = 'out_of_stock'
}

@Entity('dishes')
export class Dish {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  name!: string;

  @Column({ type: 'text', nullable: true })
  description!: string;

  @Column({ length: 2 })
  emoji!: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price!: number;

  @Column({ default: 0 })
  calories!: number;

  @Column({ type: 'decimal', precision: 3, scale: 2, default: 4.5 })
  popularity!: number;

  @Column({ type: 'simple-array', nullable: true })
  ingredients!: string[];

  @Column({ default: 'active' })
  status!: DishStatus;

  @Column({ nullable: true })
  imageUrl!: string;

  @ManyToOne(() => Category, category => category.dishes, { nullable: true })
  @JoinColumn({ name: 'categoryId' })
  category!: Category;

  @Column({ nullable: true })
  categoryId!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}