import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from '../../entities/category.entity';

@Injectable()
export class CategoryService {
  constructor(
    @InjectRepository(Category)
    private categoryRepository: Repository<Category>,
  ) {}

  async findByNavigation(navigationId: string): Promise<Category[]> {
    return this.categoryRepository.find({
      where: { navigation_id: navigationId, parent_id: null },
      relations: ['children'],
      order: { title: 'ASC' },
    });
  }

  async findByParent(parentId: string): Promise<Category[]> {
    return this.categoryRepository.find({
      where: { parent_id: parentId },
      order: { title: 'ASC' },
    });
  }

  async findOne(id: string): Promise<Category> {
    const category = await this.categoryRepository.findOne({
      where: { id },
      relations: ['navigation', 'parent', 'children'],
    });

    if (!category) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }

    return category;
  }

  async findAll(): Promise<Category[]> {
    return this.categoryRepository.find({
      relations: ['navigation'],
      order: { title: 'ASC' },
    });
  }
}

