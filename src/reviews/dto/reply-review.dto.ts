import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ReplyReviewDto {
  @ApiProperty({ example: 'Merci pour votre confiance !' })
  @IsString()
  reponseArtisan: string;
}