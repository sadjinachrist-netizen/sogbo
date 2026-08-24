import { Controller, Get, Patch, Body, Query, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { ArtisansService } from './artisans.service';
import { UpdateArtisanDto } from './dto/update-artisan.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { SearchArtisanDto } from './dto/search-artisan.dto';

@ApiTags('Artisans')
@Controller('artisans')
export class ArtisansController {
  constructor(private artisansService: ArtisansService) {}

  @Get('nearby')
  @ApiOperation({ summary: 'Trouver des artisans à proximité' })
  @ApiQuery({ name: 'lat', type: Number })
  @ApiQuery({ name: 'lng', type: Number })
  @ApiQuery({ name: 'radius', type: Number, required: false })
  findNearby(
    @Query('lat') lat: number,
    @Query('lng') lng: number,
    @Query('radius') radius: number = 10,
  ) {
    return this.artisansService.findNearby(+lat, +lng, +radius);
  }

  @Get('search')
  @ApiOperation({ summary: 'Rechercher des artisans par métier, nom, zone, distance' })
  search(@Query() dto: SearchArtisanDto) {
  return this.artisansService.search(dto);
}

  @Get('me')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Mon profil artisan' })
  getMyProfile(@Request() req: any) {
    return this.artisansService.getProfile(req.user.id);
  }

  @Patch('me')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Mettre à jour mon profil artisan' })
  updateMyProfile(@Request() req: any, @Body() dto: UpdateArtisanDto) {
    return this.artisansService.updateProfile(req.user.id, dto);
  }
}