import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Review } from './review.entity';
import { Artisan } from '../artisans/artisan.entity';
import { ReviewsService } from './reviews.service';
import { ReviewsController } from './reviews.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Review, Artisan])],
  providers: [ReviewsService],
  controllers: [ReviewsController],
  exports: [TypeOrmModule],
})
export class ReviewsModule {}