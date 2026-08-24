import { IsString, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SendOtpDto {
  @ApiProperty({ example: '+22891234567' })
  @IsString()
  @Matches(/^\+\d{10,15}$/, {
    message: 'Numéro de téléphone invalide (format: +22891234567)',
  })
  phone: string;
}