import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './category.entity';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private categoriesRepo: Repository<Category>,
  ) {}

  findAll(): Promise<Category[]> {
    return this.categoriesRepo.find({ where: { isActive: true } });
  }

  async seed(): Promise<{ message: string }> {
    const categories = [
      { name: 'Plombier', icon: '🔧', description: 'Plomberie et sanitaires' },
      { name: 'Électricien', icon: '⚡', description: 'Installations électriques' },
      { name: 'Menuisier', icon: '🪚', description: 'Travaux en bois' },
      { name: 'Soudeur', icon: '🔩', description: 'Soudure et métallerie' },
      { name: 'Tailleur', icon: '✂️', description: 'Couture et confection' },
      { name: 'Mécanicien', icon: '🚗', description: 'Réparation automobile' },
      { name: 'Carreleur', icon: '🏠', description: 'Pose de carrelage' },
      { name: 'Peintre', icon: '🖌️', description: 'Peinture bâtiment' },
      { name: 'Maçon', icon: '🧱', description: 'Construction et maçonnerie' },
      { name: 'Climaticien', icon: '❄️', description: 'Installation climatisation' },
    ];

    for (const cat of categories) {
      const exists = await this.categoriesRepo.findOne({ where: { name: cat.name } });
      if (!exists) await this.categoriesRepo.save(this.categoriesRepo.create(cat));
    }

    return { message: `${categories.length} catégories initialisées` };
  }
}