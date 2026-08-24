import { IsInt, IsOptional, IsString, IsUUID, Max, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateReviewDto {
  @ApiProperty({ example: 'uuid-reservation' })
  @IsUUID()
  reservationId: string;

  @ApiProperty({ example: 'uuid-artisan' })
  @IsUUID()
  artisanId: string;

  @ApiProperty({ example: 4 })
  @IsInt()
  @Min(1)
  @Max(5)
  note: number;

  @ApiPropertyOptional({ example: 'Très bon travail, rapide et efficace.' })
  @IsOptional()
  @IsString()
  commentaire?: string;
}