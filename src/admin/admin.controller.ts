import {
  Controller,
  Get,
  Patch,
  Delete,
  Post,
  Param,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { BroadcastDto } from './dto/broadcast.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../users/user.entity';

@ApiTags('Administration')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@Controller('admin')
export class AdminController {
  constructor(private adminService: AdminService) {}

  @Get('dashboard')
  @ApiOperation({ summary: 'Tableau de bord — statistiques globales' })
  dashboard() {
    return this.adminService.getDashboard();
  }

  @Get('users')
  @ApiOperation({ summary: 'Lister tous les utilisateurs' })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  getUsers(@Query('page') page = 1, @Query('limit') limit = 20) {
    return this.adminService.getAllUsers(+page, +limit);
  }

  @Patch('users/:id/suspend')
  @ApiOperation({ summary: 'Suspendre un compte utilisateur' })
  suspend(@Param('id') id: string) {
    return this.adminService.suspendUser(id);
  }

  @Patch('users/:id/reactivate')
  @ApiOperation({ summary: 'Réactiver un compte utilisateur' })
  reactivate(@Param('id') id: string) {
    return this.adminService.reactivateUser(id);
  }

  @Patch('artisans/:id/verify')
  @ApiOperation({ summary: 'Vérifier l\'identité d\'un artisan (badge vérifié)' })
  verifyArtisan(@Param('id') id: string) {
    return this.adminService.verifyArtisan(id);
  }

  @Get('reviews/signalled')
  @ApiOperation({ summary: 'Avis signalés' })
  signalledReviews() {
    return this.adminService.getSignalledReviews();
  }

  @Delete('reviews/:id')
  @ApiOperation({ summary: 'Supprimer un avis inapproprié' })
  deleteReview(@Param('id') id: string) {
    return this.adminService.deleteReview(id);
  }

  @Get('reservations')
  @ApiOperation({ summary: 'Toutes les réservations' })
  @ApiQuery({ name: 'page', required: false })
  allReservations(@Query('page') page = 1) {
    return this.adminService.getAllReservations(+page);
  }

  @Post('broadcast')
  @ApiOperation({ summary: 'Envoyer une notification push à tous les utilisateurs' })
  broadcast(@Body() dto: BroadcastDto) {
    return this.adminService.sendBroadcast(dto.titre, dto.contenu, dto.target);
  }
}