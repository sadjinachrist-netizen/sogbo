import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserStatus } from '../users/user.entity';
import { Artisan } from '../artisans/artisan.entity';
import { Reservation } from '../reservations/reservation.entity';
import { Payment } from '../payments/payment.entity';
import { Review } from '../reviews/review.entity';
import { NotificationsService } from '../notifications/notifications.service';
import { NotificationType } from '../notifications/notification.entity';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(User)
    private usersRepo: Repository<User>,
    @InjectRepository(Artisan)
    private artisansRepo: Repository<Artisan>,
    @InjectRepository(Reservation)
    private reservationsRepo: Repository<Reservation>,
    @InjectRepository(Payment)
    private paymentsRepo: Repository<Payment>,
    @InjectRepository(Review)
    private reviewsRepo: Repository<Review>,
    private notificationsService: NotificationsService,
  ) {}

  async getDashboard() {
    const [
      totalUsers,
      totalArtisans,
      totalReservations,
      totalRevenue,
      pendingVerifications,
      signalledReviews,
    ] = await Promise.all([
      this.usersRepo.count(),
      this.artisansRepo.count(),
      this.reservationsRepo.count(),
      this.paymentsRepo
        .createQueryBuilder('p')
        .select('SUM(p.commission)', 'total')
        .where('p.status = :s', { s: 'success' })
        .getRawOne(),
      this.artisansRepo.count({ where: { isVerifiedByAdmin: false } }),
      this.reviewsRepo.count({ where: { estSignale: true } }),
    ]);

    return {
      totalUsers,
      totalArtisans,
      totalReservations,
      totalRevenueSogbo: Number(totalRevenue?.total ?? 0),
      pendingVerifications,
      signalledReviews,
    };
  }

  async getAllUsers(page = 1, limit = 20) {
    const [data, total] = await this.usersRepo.findAndCount({
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return { data, total, page };
  }

  async suspendUser(userId: string): Promise<{ message: string }> {
    const user = await this.usersRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('Utilisateur introuvable');
    user.status = UserStatus.SUSPENDED;
    await this.usersRepo.save(user);
    await this.notificationsService.send(
      userId,
      'Compte suspendu',
      'Votre compte SOGBO a été suspendu. Contactez le support.',
      NotificationType.SYSTEME,
      user.fcmToken,
    );
    return { message: 'Compte suspendu' };
  }

  async reactivateUser(userId: string): Promise<{ message: string }> {
    const user = await this.usersRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('Utilisateur introuvable');
    user.status = UserStatus.ACTIVE;
    await this.usersRepo.save(user);
    await this.notificationsService.send(
      userId,
      'Compte réactivé',
      'Votre compte SOGBO a été réactivé. Bienvenue de retour !',
      NotificationType.SYSTEME,
      user.fcmToken,
    );
    return { message: 'Compte réactivé' };
  }

  async verifyArtisan(artisanId: string): Promise<{ message: string }> {
    const artisan = await this.artisansRepo.findOne({
      where: { id: artisanId },
      relations: { user: true },
    });
    if (!artisan) throw new NotFoundException('Artisan introuvable');
    artisan.isVerifiedByAdmin = true;
    await this.artisansRepo.save(artisan);
    await this.notificationsService.send(
      artisan.user.id,
      'Identité vérifiée',
      'Félicitations ! Votre badge de vérification SOGBO a été attribué.',
      NotificationType.SYSTEME,
      artisan.user.fcmToken,
    );
    return { message: 'Artisan vérifié avec succès' };
  }

  async getSignalledReviews() {
    return this.reviewsRepo.find({
      where: { estSignale: true },
      relations: { client: true, artisan: { user: true } },
      order: { createdAt: 'DESC' },
    });
  }

  async deleteReview(reviewId: string): Promise<{ message: string }> {
    const review = await this.reviewsRepo.findOne({ where: { id: reviewId } });
    if (!review) throw new NotFoundException('Avis introuvable');
    await this.reviewsRepo.remove(review);
    return { message: 'Avis supprimé' };
  }

  async getAllReservations(page = 1, limit = 20) {
    const [data, total] = await this.reservationsRepo.findAndCount({
      relations: { client: true, artisan: { user: true }, category: true },
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return { data, total, page };
  }

  async sendBroadcast(
    titre: string,
    contenu: string,
    target: 'all' | 'clients' | 'artisans',
  ): Promise<{ message: string; sent: number }> {
    let users: User[] = [];

    if (target === 'all') {
      users = await this.usersRepo.find({ where: { status: UserStatus.ACTIVE } });
    } else if (target === 'clients') {
      users = await this.usersRepo.find({
        where: { status: UserStatus.ACTIVE, role: 'client' as any },
      });
    } else {
      users = await this.usersRepo.find({
        where: { status: UserStatus.ACTIVE, role: 'artisan' as any },
      });
    }

    await this.notificationsService.sendToMany(
      users.map((u) => ({ id: u.id, fcmToken: u.fcmToken })),
      titre,
      contenu,
      NotificationType.SYSTEME,
    );

    return { message: 'Notification envoyée', sent: users.length };
  }
}