import { Controller, Post, Get, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { PaymentsService } from './payments.service';
import { InitiatePaymentDto } from './dto/initiate-payment.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Payments')
@Controller('payments')
export class PaymentsController {
  constructor(private paymentsService: PaymentsService) {}

  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Initier un paiement (TMoney / Flooz / Cash)' })
  initiate(@Request() req: any, @Body() dto: InitiatePaymentDto) {
    return this.paymentsService.initiate(req.user.id, dto);
  }

  @Get('my-payments')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Mes paiements' })
  myPayments(@Request() req: any) {
    return this.paymentsService.findMyPayments(req.user.id);
  }

  @Get('reservation/:reservationId')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Paiements d\'une réservation' })
  byReservation(@Param('reservationId') reservationId: string) {
    return this.paymentsService.findByReservation(reservationId);
  }

  @Post('webhook')
  @ApiOperation({ summary: 'Webhook callback opérateur mobile money' })
  webhook(@Body() body: any) {
    return this.paymentsService.handleWebhook(body);
  }
}