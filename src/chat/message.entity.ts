import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
} from 'typeorm';
import { User } from '../users/user.entity';
import { Conversation } from './conversation.entity';

export enum MessageType {
  TEXTE = 'texte',
  IMAGE = 'image',
}

@Entity('messages')
export class Message {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Conversation, { onDelete: 'CASCADE' })
  conversation: Conversation;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  sender: User;

  @Column({ type: 'text', nullable: true })
  contenu: string | null;

  @Column({
    type: 'enum',
    enum: MessageType,
    default: MessageType.TEXTE,
  })
  type: MessageType;

  @Column({ type: 'varchar', nullable: true })
  urlMedia: string | null;

  @Column({ default: false })
  estLu: boolean;

  @CreateDateColumn()
  createdAt: Date;
}