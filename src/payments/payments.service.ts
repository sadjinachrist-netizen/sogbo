import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { Payment, PaymentStatus, PaymentMethod } from './payment.entity';
import { InitiatePaymentDto } from './dto/initiate-payment.dto';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Payment)
    private paymentsRepo: Repository<Payment>,
    private config: ConfigService,
  ) {}

  async initiate(payerId: string, dto: InitiatePaymentDto): Promise<Payment> {
    const payment = this.paymentsRepo.create({
      payer: { id: payerId } as any,
      reservation: { id: dto.reservationId } as any,
      amount: dto.amount,
      method: dto.method,
      phoneNumber: dto.phoneNumber,
      status: PaymentStatus.PENDING,
    });

    const saved = await this.paymentsRepo.save(payment);

    if (this.config.get('NODE_ENV') === 'development') {
      return this.simulatePayment(saved.id);
    }

    return this.processWithProvider(saved, dto);
  }

  private async simulatePayment(paymentId: string): Promise<Payment> {
    await new Promise((r) => setTimeout(r, 1000));

    const payment = await this.paymentsRepo.findOne({ where: { id: paymentId } });
    if (!payment) throw new NotFoundException('Paiement introuvable');

    payment.status = PaymentStatus.SUCCESS;
    payment.transactionId = `SIM-${uuidv4().slice(0, 8).toUpperCase()}`;
    payment.providerReference = `DEV-${Date.now()}`;

    console.log(`[SIMULATION] Paiement ${payment.transactionId} — ${payment.amount} XOF via ${payment.method}`);

    return this.paymentsRepo.save(payment);
  }

  private async processWithProvider(payment: Payment, dto: InitiatePaymentDto): Promise<Payment> {
    try {
      if (dto.method === PaymentMethod.TMONEY) {
        return this.processTMoney(payment, dto);
      } else if (dto.method === PaymentMethod.FLOOZ) {
        return this.processFlooz(payment, dto);
      }
      return payment;
    } catch (error) {
      payment.status = PaymentStatus.FAILED;
      payment.failureReason = error.message;
      return this.paymentsRepo.save(payment);
    }
  }

  private async processTMoney(payment: Payment, dto: InitiatePaymentDto): Promise<Payment> {
    // TODO: Intégrer l'API TMoney quand les credentials sont disponibles
    // const response = await axios.post(this.config.get('TMONEY_BASE_URL') + '/payment', {
    //   merchantId: this.config.get('TMONEY_MERCHANT_ID'),
    //   amount: dto.amount,
    //   phone: dto.phoneNumber,
    //   reference: payment.id,
    // }, { headers: { Authorization: `Bearer ${this.config.get('TMONEY_API_KEY')}` } });
    // payment.transactionId = response.data.transactionId;
    // payment.status = PaymentStatus.SUCCESS;
    throw new BadRequestException('Intégration TMoney en attente de credentials');
  }

  private async processFlooz(payment: Payment, dto: InitiatePaymentDto): Promise<Payment> {
    // TODO: Intégrer l'API Flooz/Moov Money quand les credentials sont disponibles
    throw new BadRequestException('Intégration Flooz en attente de credentials');
  }

  async findByReservation(reservationId: string): Promise<Payment[]> {
    return this.paymentsRepo.find({
      where: { reservation: { id: reservationId } },
      order: { createdAt: 'DESC' },
    });
  }

  async findMyPayments(userId: string): Promise<Payment[]> {
    return this.paymentsRepo.find({
      where: { payer: { id: userId } },
      relations: { reservation: true },
      order: { createdAt: 'DESC' },
    });
  }

  async handleWebhook(body: any): Promise<{ received: boolean }> {
    // TODO: Traiter les callbacks de TMoney/Flooz
    console.log('[WEBHOOK Paiement]', body);
    return { received: true };
  }
}