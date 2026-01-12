import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { NavigationService } from './navigation.service';
import { Navigation } from '../../entities/navigation.entity';

@Controller('navigation')
export class NavigationController {
  constructor(private readonly navigationService: NavigationService) {}

  @Get()
  async findAll(): Promise<Navigation[]> {
    return this.navigationService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<Navigation> {
    return this.navigationService.findOne(id);
  }

  @Get('slug/:slug')
  async findBySlug(@Param('slug') slug: string): Promise<Navigation> {
    return this.navigationService.findBySlug(slug);
  }
}

