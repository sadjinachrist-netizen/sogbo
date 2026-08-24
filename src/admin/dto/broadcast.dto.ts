import { IsString, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class BroadcastDto {
  @ApiProperty({ example: 'Maintenance programmée' })
  @IsString()
  titre: string;

  @ApiProperty({ example: 'SOGBO sera indisponible le 01/09 de 2h à 4h.' })
  @IsString()
  contenu: string;

  @ApiProperty({ enum: ['all', 'clients', 'artisans'], example: 'all' })
  @IsEnum(['all', 'clients', 'artisans'])
  target: 'all' | 'clients' | 'artisans';
}