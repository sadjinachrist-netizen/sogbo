import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { User } from '../users/user.entity';
import { Artisan } from '../artisans/artisan.entity';
import { Reservation } from '../reservations/reservation.entity';

@Entity('reviews')
export class Review {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  client: User;

  @ManyToOne(() => Artisan, { onDelete: 'CASCADE' })
  artisan: Artisan;

  @OneToOne(() => Reservation, { onDelete: 'CASCADE' })
  @JoinColumn()
  reservation: Reservation;

  @Column({ type: 'int' })
  note: number;

  @Column({ type: 'text', nullable: true })
  commentaire: string | null;

  @Column({ type: 'text', nullable: true })
  reponseArtisan: string | null;

  @Column({ default: false })
  estSignale: boolean;

  @CreateDateColumn()
  createdAt: Date;
}