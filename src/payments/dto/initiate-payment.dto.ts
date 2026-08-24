import { IsEnum, IsNumber, IsString, IsUUID, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { PaymentMethod } from '../payment.entity';

export class InitiatePaymentDto {
  @ApiProperty({ example: 'uuid-reservation' })
  @IsUUID()
  reservationId: string;

  @ApiProperty({ example: 5000 })
  @IsNumber()
  @Min(100)
  amount: number;

  @ApiProperty({ enum: PaymentMethod })
  @IsEnum(PaymentMethod)
  method: PaymentMethod;

  @ApiProperty({ example: '+22891234567' })
  @IsString()
  phoneNumber: string;
}