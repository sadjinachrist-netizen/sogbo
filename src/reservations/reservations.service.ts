import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Reservation, ReservationStatus } from './reservation.entity';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { UpdateReservationDto } from './dto/update-reservation.dto';

@Injectable()
export class ReservationsService {
  constructor(
    @InjectRepository(Reservation)
    private reservationsRepo: Repository<Reservation>,
  ) {}

  async create(clientId: string, dto: CreateReservationDto): Promise<Reservation> {
    const reservation = this.reservationsRepo.create({
      client: { id: clientId } as any,
      artisan: { id: dto.artisanId } as any,
      category: dto.categoryId ? ({ id: dto.categoryId } as any) : null,
      description: dto.description,
      address: dto.address ?? null,
      latitude: dto.latitude ?? null,
      longitude: dto.longitude ?? null,
      scheduledAt: dto.scheduledAt ? new Date(dto.scheduledAt) : null,
      notes: dto.notes ?? null,
    });
    return this.reservationsRepo.save(reservation);
  }

  async findAllForClient(clientId: string): Promise<Reservation[]> {
    return this.reservationsRepo.find({
      where: { client: { id: clientId } },
      relations: { artisan: { user: true }, category: true },
      order: { createdAt: 'DESC' },
    });
  }

  async findAllForArtisan(artisanUserId: string): Promise<Reservation[]> {
    return this.reservationsRepo.find({
      where: { artisan: { user: { id: artisanUserId } } },
      relations: { client: true, category: true },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Reservation> {
    const reservation = await this.reservationsRepo.findOne({
      where: { id },
      relations: { client: true, artisan: { user: true }, category: true },
    });
    if (!reservation) throw new NotFoundException('Réservation introuvable');
    return reservation;
  }

  async updateStatus(
    id: string,
    userId: string,
    dto: UpdateReservationDto,
  ): Promise<Reservation> {
    const reservation = await this.findOne(id);

    const isClient = reservation.client.id === userId;
    const isArtisan = reservation.artisan.user.id === userId;

    if (!isClient && !isArtisan) {
      throw new ForbiddenException('Accès refusé');
    }

    if (dto.status === ReservationStatus.CANCELLED && !isClient) {
      throw new ForbiddenException('Seul le client peut annuler');
    }

    if (
      [ReservationStatus.ACCEPTED, ReservationStatus.REJECTED, ReservationStatus.COMPLETED].includes(
        dto.status as ReservationStatus,
      ) &&
      !isArtisan
    ) {
      throw new ForbiddenException('Seul l\'artisan peut effectuer cette action');
    }

    Object.assign(reservation, dto);
    return this.reservationsRepo.save(reservation);
  }
}