import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('reviews')
export class Review {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ nullable: true })
  customerName!: string;

  @Column({ nullable: true })
  customerEmail!: string;

  @Column()
  dishId!: string;

  @Column({ type: 'int', default: 5 })
  rating!: number;

  @Column({ type: 'text', nullable: true })
  comment!: string;

  @Column({ default: true })
  isActive!: boolean;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}