import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Artisan } from './artisan.entity';
import { Category } from '../categories/category.entity';
import { ArtisansService } from './artisans.service';
import { ArtisansController } from './artisans.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Artisan, Category])],
  providers: [ArtisansService],
  controllers: [ArtisansController],
  exports: [TypeOrmModule, ArtisansService],
})
export class ArtisansModule {}