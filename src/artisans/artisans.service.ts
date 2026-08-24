import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Artisan } from './artisan.entity';
import { Category } from '../categories/category.entity';
import { UpdateArtisanDto } from './dto/update-artisan.dto';
import { SearchArtisanDto, SortBy } from './dto/search-artisan.dto';

@Injectable()
export class ArtisansService {
  constructor(
    @InjectRepository(Artisan)
    private artisansRepo: Repository<Artisan>,
    @InjectRepository(Category)
    private categoriesRepo: Repository<Category>,
  ) {}

  async getProfile(userId: string): Promise<Artisan> {
    const artisan = await this.artisansRepo.findOne({
      where: { user: { id: userId } },
      relations: { user: true, category: true },
    });
    if (!artisan) throw new NotFoundException('Profil artisan introuvable');
    return artisan;
  }

  async updateProfile(userId: string, dto: UpdateArtisanDto): Promise<Artisan> {
    let artisan = await this.artisansRepo.findOne({
      where: { user: { id: userId } },
      relations: { user: true, category: true },
    });

    if (!artisan) {
      artisan = this.artisansRepo.create({ user: { id: userId } as any });
    }

    const { categoryId, ...rest } = dto;

    if (categoryId) {
      const category = await this.categoriesRepo.findOne({ where: { id: categoryId } });
      if (!category) throw new NotFoundException('Catégorie introuvable');
      artisan.category = category;
    }

    Object.assign(artisan, rest);
    return this.artisansRepo.save(artisan);
  }

  async findNearby(lat: number, lng: number, radiusKm: number): Promise<Artisan[]> {
    return this.artisansRepo
      .createQueryBuilder('artisan')
      .leftJoinAndSelect('artisan.user', 'user')
      .leftJoinAndSelect('artisan.category', 'category')
      .where('artisan.latitude IS NOT NULL')
      .andWhere('artisan.availabilityStatus = :status', { status: 'available' })
      .andWhere(
        `(6371 * acos(cos(radians(:lat)) * cos(radians(artisan.latitude)) * cos(radians(artisan.longitude) - radians(:lng)) + sin(radians(:lat)) * sin(radians(artisan.latitude)))) < :radius`,
        { lat, lng, radius: radiusKm },
      )
      .getMany();
  }

  async search(dto: SearchArtisanDto): Promise<{ data: Artisan[]; total: number; page: number }> {
  const page = dto.page ?? 1;
  const limit = dto.limit ?? 10;
  const radius = dto.radius ?? 20;

  let qb = this.artisansRepo
    .createQueryBuilder('artisan')
    .leftJoinAndSelect('artisan.user', 'user')
    .leftJoinAndSelect('artisan.category', 'category')
    .where('user.status = :status', { status: 'actif' });

  // Filtre disponibilité
  if (dto.availableOnly) {
    qb = qb.andWhere('artisan.availabilityStatus = :avail', { avail: 'available' });
  }

  // Filtre par catégorie
  if (dto.categoryId) {
    qb = qb.andWhere('category.id = :categoryId', { categoryId: dto.categoryId });
  }

  // Recherche texte (nom ou catégorie)
  if (dto.query) {
    qb = qb.andWhere(
      '(LOWER(user.firstName) LIKE :q OR LOWER(user.lastName) LIKE :q OR LOWER(category.name) LIKE :q OR LOWER(artisan.bio) LIKE :q)',
      { q: `%${dto.query.toLowerCase()}%` },
    );
  }

  // Filtre par quartier
  if (dto.quartier) {
    qb = qb.andWhere('LOWER(artisan.address) LIKE :quartier', {
      quartier: `%${dto.quartier.toLowerCase()}%`,
    });
  }

  // Filtre par note minimum
  if (dto.minRating) {
    qb = qb.andWhere('artisan.averageRating >= :minRating', { minRating: dto.minRating });
  }

  // Filtre géographique + calcul distance
  if (dto.lat && dto.lng) {
    qb = qb
      .andWhere('artisan.latitude IS NOT NULL')
      .andWhere(
        `(6371 * acos(LEAST(1, cos(radians(:lat)) * cos(radians(artisan.latitude)) * cos(radians(artisan.longitude) - radians(:lng)) + sin(radians(:lat)) * sin(radians(artisan.latitude))))) < :radius`,
        { lat: dto.lat, lng: dto.lng, radius },
      )
      .addSelect(
        `(6371 * acos(LEAST(1, cos(radians(:lat)) * cos(radians(artisan.latitude)) * cos(radians(artisan.longitude) - radians(:lng)) + sin(radians(:lat)) * sin(radians(artisan.latitude)))))`,
        'distance_km',
      );
  }

  // Tri
  if (dto.sortBy === SortBy.RATING) {
    qb = qb.orderBy('artisan.averageRating', 'DESC');
  } else if (dto.sortBy === SortBy.MISSIONS) {
    qb = qb.orderBy('artisan.totalReviews', 'DESC');
  } else if (dto.lat && dto.lng) {
    qb = qb.orderBy('distance_km', 'ASC');
  } else {
    qb = qb.orderBy('artisan.averageRating', 'DESC');
  }

  const total = await qb.getCount();
  const data = await qb.skip((page - 1) * limit).take(limit).getMany();

  return { data, total, page };
}

}