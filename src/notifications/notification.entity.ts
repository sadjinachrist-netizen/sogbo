import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
} from 'typeorm';
import { User } from '../users/user.entity';

export enum NotificationType {
  MESSAGE = 'message',
  DEMANDE = 'demande',
  PAIEMENT = 'paiement',
  SYSTEME = 'systeme',
}

@Entity('notifications')
export class Notification {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  recipient: User;

  @Column({ type: 'varchar' })
  titre: string;

  @Column({ type: 'varchar' })
  contenu: string;

  @Column({
    type: 'enum',
    enum: NotificationType,
    default: NotificationType.SYSTEME,
  })
  type: NotificationType;

  @Column({ default: false })
  estLu: boolean;

  @Column({ type: 'varchar', nullable: true })
  referenceId: string | null;

  @CreateDateColumn()
  createdAt: Date;
}