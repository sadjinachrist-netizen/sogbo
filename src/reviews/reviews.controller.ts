import { Controller, Post, Patch, Get, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { ReviewsService } from './reviews.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { ReplyReviewDto } from './dto/reply-review.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Reviews')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('reviews')
export class ReviewsController {
  constructor(private reviewsService: ReviewsService) {}

  @Post()
  @ApiOperation({ summary: 'Laisser un avis après une mission' })
  create(@Request() req: any, @Body() dto: CreateReviewDto) {
    return this.reviewsService.create(req.user.id, dto);
  }

  @Patch(':id/reply')
  @ApiOperation({ summary: 'Répondre à un avis (artisan)' })
  reply(@Param('id') id: string, @Request() req: any, @Body() dto: ReplyReviewDto) {
    return this.reviewsService.replyToReview(id, req.user.id, dto);
  }

  @Patch(':id/signaler')
  @ApiOperation({ summary: 'Signaler un avis inapproprié' })
  signaler(@Param('id') id: string) {
    return this.reviewsService.signaler(id);
  }

  @Get('artisan/:artisanId')
  @ApiOperation({ summary: 'Avis d\'un artisan' })
  byArtisan(@Param('artisanId') artisanId: string) {
    return this.reviewsService.findByArtisan(artisanId);
  }
}