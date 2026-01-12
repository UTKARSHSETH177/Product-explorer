import { Controller, Get, Param, ParseUUIDPipe, Query } from '@nestjs/common';
import { CategoryService } from './category.service';
import { Category } from '../../entities/category.entity';

@Controller('categories')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @Get()
  async findAll(): Promise<Category[]> {
    return this.categoryService.findAll();
  }

  @Get('navigation/:navigationId')
  async findByNavigation(
    @Param('navigationId', ParseUUIDPipe) navigationId: string,
  ): Promise<Category[]> {
    return this.categoryService.findByNavigation(navigationId);
  }

  @Get('parent/:parentId')
  async findByParent(
    @Param('parentId', ParseUUIDPipe) parentId: string,
  ): Promise<Category[]> {
    return this.categoryService.findByParent(parentId);
  }

  @Get(':id')
  async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<Category> {
    return this.categoryService.findOne(id);
  }
}

