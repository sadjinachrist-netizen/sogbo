import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { Notification, NotificationType } from './notification.entity';

@Injectable()
export class NotificationsService {
  private messaging: any = null;

  constructor(
    @InjectRepository(Notification)
    private notificationsRepo: Repository<Notification>,
    private config: ConfigService,
  ) {
    this.initFirebase();
  }

  private async initFirebase() {
    const projectId = this.config.get('FIREBASE_PROJECT_ID');
    if (!projectId || projectId === 'ton_project_id') {
      console.log('[FCM] Mode simulation — Firebase non configuré');
      return;
    }

    try {
      const { initializeApp, getApps, cert } = await import('firebase-admin/app');
      const { getMessaging } = await import('firebase-admin/messaging');

      if (!getApps().length) {
        initializeApp({
          credential: cert({
            projectId,
            privateKey: this.config.get('FIREBASE_PRIVATE_KEY')?.replace(/\\n/g, '\n'),
            clientEmail: this.config.get('FIREBASE_CLIENT_EMAIL'),
          }),
        });
      }

      this.messaging = getMessaging();
      console.log('[FCM] Firebase initialisé');
    } catch (e) {
      console.log('[FCM] Erreur init Firebase:', e.message);
    }
  }

  async send(
    recipientId: string,
    titre: string,
    contenu: string,
    type: NotificationType,
    fcmToken?: string | null,
    referenceId?: string,
  ): Promise<Notification> {
    const notification = this.notificationsRepo.create({
      recipient: { id: recipientId } as any,
      titre,
      contenu,
      type,
      referenceId: referenceId ?? null,
    });

    const saved = await this.notificationsRepo.save(notification);

    if (fcmToken) {
      await this.sendPush(fcmToken, titre, contenu);
    }

    return saved;
  }

  private async sendPush(token: string, title: string, body: string): Promise<void> {
    if (!this.messaging) {
      console.log(`[FCM SIMULATION] Push → "${title}": ${body}`);
      return;
    }

    try {
      await this.messaging.send({ token, notification: { title, body } });
    } catch (e) {
      console.error('[FCM] Erreur envoi push:', e.message);
    }
  }

  async sendToMany(
    recipients: Array<{ id: string; fcmToken: string | null }>,
    titre: string,
    contenu: string,
    type: NotificationType,
  ): Promise<void> {
    await Promise.all(
      recipients.map((r) => this.send(r.id, titre, contenu, type, r.fcmToken)),
    );
  }

  async findMyNotifications(userId: string): Promise<Notification[]> {
    return this.notificationsRepo.find({
      where: { recipient: { id: userId } },
      order: { createdAt: 'DESC' },
      take: 50,
    });
  }

  async markAllAsRead(userId: string): Promise<{ message: string }> {
    await this.notificationsRepo
      .createQueryBuilder()
      .update(Notification)
      .set({ estLu: true })
      .where('recipientId = :userId', { userId })
      .execute();
    return { message: 'Toutes les notifications marquées comme lues' };
  }

  async countUnread(userId: string): Promise<{ count: number }> {
    const count = await this.notificationsRepo.count({
      where: { recipient: { id: userId }, estLu: false },
    });
    return { count };
  }
}