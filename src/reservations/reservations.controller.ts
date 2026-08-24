import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { ReservationsService } from './reservations.service';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { UpdateReservationDto } from './dto/update-reservation.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Reservations')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('reservations')
export class ReservationsController {
  constructor(private reservationsService: ReservationsService) {}

  @Post()
  @ApiOperation({ summary: 'Créer une réservation (client)' })
  create(@Request() req: any, @Body() dto: CreateReservationDto) {
    return this.reservationsService.create(req.user.id, dto);
  }

  @Get('my-requests')
  @ApiOperation({ summary: 'Mes réservations en tant que client' })
  myRequests(@Request() req: any) {
    return this.reservationsService.findAllForClient(req.user.id);
  }

  @Get('my-jobs')
  @ApiOperation({ summary: 'Mes missions en tant qu\'artisan' })
  myJobs(@Request() req: any) {
    return this.reservationsService.findAllForArtisan(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Détail d\'une réservation' })
  findOne(@Param('id') id: string) {
    return this.reservationsService.findOne(id);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Mettre à jour le statut d\'une réservation' })
  updateStatus(
    @Param('id') id: string,
    @Request() req: any,
    @Body() dto: UpdateReservationDto,
  ) {
    return this.reservationsService.updateStatus(id, req.user.id, dto);
  }
}