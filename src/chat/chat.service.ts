import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Conversation } from './conversation.entity';
import { Message, MessageType } from './message.entity';

@Injectable()
export class ChatService {
  constructor(
    @InjectRepository(Conversation)
    private conversationsRepo: Repository<Conversation>,
    @InjectRepository(Message)
    private messagesRepo: Repository<Message>,
  ) {}

  async getOrCreateConversation(reservationId: string): Promise<Conversation> {
    let conv = await this.conversationsRepo.findOne({
      where: { reservation: { id: reservationId } },
    });

    if (!conv) {
      conv = this.conversationsRepo.create({
        reservation: { id: reservationId } as any,
      });
      conv = await this.conversationsRepo.save(conv);
    }

    return conv;
  }

  async getMessages(conversationId: string): Promise<Message[]> {
    return this.messagesRepo.find({
      where: { conversation: { id: conversationId } },
      relations: { sender: true },
      order: { createdAt: 'ASC' },
    });
  }

  async saveMessage(
    conversationId: string,
    senderId: string,
    contenu: string,
    type: MessageType = MessageType.TEXTE,
    urlMedia?: string,
  ): Promise<Message> {
    const message = this.messagesRepo.create({
      conversation: { id: conversationId } as any,
      sender: { id: senderId } as any,
      contenu,
      type,
      urlMedia: urlMedia ?? null,
    });

    const saved = await this.messagesRepo.save(message);

    await this.conversationsRepo.update(conversationId, {
      lastMessageAt: new Date(),
    });

    return saved;
  }

  async markAsRead(conversationId: string, userId: string): Promise<void> {
    await this.messagesRepo
      .createQueryBuilder()
      .update(Message)
      .set({ estLu: true })
      .where('conversationId = :conversationId', { conversationId })
      .andWhere('senderId != :userId', { userId })
      .execute();
  }

  async getMyConversations(userId: string): Promise<Conversation[]> {
    return this.conversationsRepo
      .createQueryBuilder('conv')
      .leftJoinAndSelect('conv.reservation', 'reservation')
      .leftJoinAndSelect('reservation.client', 'client')
      .leftJoinAndSelect('reservation.artisan', 'artisan')
      .leftJoinAndSelect('artisan.user', 'artisanUser')
      .where('client.id = :userId OR artisanUser.id = :userId', { userId })
      .orderBy('conv.lastMessageAt', 'DESC')
      .getMany();
  }
}