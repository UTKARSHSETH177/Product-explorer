import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Navigation } from '../../entities/navigation.entity';

@Injectable()
export class NavigationService {
  constructor(
    @InjectRepository(Navigation)
    private navigationRepository: Repository<Navigation>,
  ) {}

  async findAll(): Promise<Navigation[]> {
    return this.navigationRepository.find({
      order: { created_at: 'ASC' },
    });
  }

  async findOne(id: string): Promise<Navigation> {
    const navigation = await this.navigationRepository.findOne({
      where: { id },
      relations: ['categories'],
    });

    if (!navigation) {
      throw new NotFoundException(`Navigation with ID ${id} not found`);
    }

    return navigation;
  }

  async findBySlug(slug: string): Promise<Navigation> {
    const navigation = await this.navigationRepository.findOne({
      where: { slug },
      relations: ['categories'],
    });

    if (!navigation) {
      throw new NotFoundException(`Navigation with slug ${slug} not found`);
    }

    return navigation;
  }
}

