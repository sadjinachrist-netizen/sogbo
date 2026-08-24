import { Controller, Get, Post } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { CategoriesService } from './categories.service';

@ApiTags('Categories')
@Controller('categories')
export class CategoriesController {
  constructor(private categoriesService: CategoriesService) {}

  @Get()
  @ApiOperation({ summary: 'Lister toutes les catégories de métiers' })
  findAll() {
    return this.categoriesService.findAll();
  }

  @Post('seed')
  @ApiOperation({ summary: 'Initialiser les catégories de métiers (admin)' })
  seed() {
    return this.categoriesService.seed();
  }
}