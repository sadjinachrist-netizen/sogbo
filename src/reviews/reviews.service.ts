import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Review } from './review.entity';
import { Artisan } from '../artisans/artisan.entity';
import { CreateReviewDto } from './dto/create-review.dto';
import { ReplyReviewDto } from './dto/reply-review.dto';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(Review)
    private reviewsRepo: Repository<Review>,
    @InjectRepository(Artisan)
    private artisansRepo: Repository<Artisan>,
  ) {}

  async create(clientId: string, dto: CreateReviewDto): Promise<Review> {
    const existing = await this.reviewsRepo.findOne({
      where: { reservation: { id: dto.reservationId } },
    });
    if (existing) throw new BadRequestException('Un avis existe déjà pour cette réservation');

    const review = this.reviewsRepo.create({
      client: { id: clientId } as any,
      artisan: { id: dto.artisanId } as any,
      reservation: { id: dto.reservationId } as any,
      note: dto.note,
      commentaire: dto.commentaire ?? null,
    });

    const saved = await this.reviewsRepo.save(review);
    await this.updateArtisanRating(dto.artisanId);
    return saved;
  }

  async replyToReview(reviewId: string, artisanUserId: string, dto: ReplyReviewDto): Promise<Review> {
    const review = await this.reviewsRepo.findOne({
      where: { id: reviewId },
      relations: { artisan: { user: true } },
    });
    if (!review) throw new NotFoundException('Avis introuvable');
    if (review.artisan.user.id !== artisanUserId) throw new ForbiddenException('Accès refusé');
    if (review.reponseArtisan) throw new BadRequestException('Une réponse existe déjà');

    review.reponseArtisan = dto.reponseArtisan;
    return this.reviewsRepo.save(review);
  }

  async signaler(reviewId: string): Promise<Review> {
    const review = await this.reviewsRepo.findOne({ where: { id: reviewId } });
    if (!review) throw new NotFoundException('Avis introuvable');
    review.estSignale = true;
    return this.reviewsRepo.save(review);
  }

  async findByArtisan(artisanId: string): Promise<Review[]> {
    return this.reviewsRepo.find({
      where: { artisan: { id: artisanId } },
      relations: { client: true },
      order: { createdAt: 'DESC' },
    });
  }

  private async updateArtisanRating(artisanId: string): Promise<void> {
    const reviews = await this.reviewsRepo.find({
      where: { artisan: { id: artisanId } },
    });
    const avg = reviews.reduce((sum, r) => sum + r.note, 0) / reviews.length;
    await this.artisansRepo.update(artisanId, {
      averageRating: Math.round(avg * 100) / 100,
      totalReviews: reviews.length,
    });
  }
}