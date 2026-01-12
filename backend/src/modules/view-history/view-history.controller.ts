import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { ViewHistoryService, CreateViewHistoryDto } from './view-history.service';
import { ViewHistory } from '../../entities/view-history.entity';

@Controller('view-history')
export class ViewHistoryController {
  constructor(private readonly viewHistoryService: ViewHistoryService) {}

  @Post()
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async create(@Body() dto: CreateViewHistoryDto): Promise<ViewHistory> {
    return this.viewHistoryService.create(dto);
  }

  @Get('session/:sessionId')
  async findBySession(@Param('sessionId') sessionId: string): Promise<ViewHistory[]> {
    return this.viewHistoryService.findBySession(sessionId);
  }

  @Get('user/:userId')
  async findByUser(@Param('userId') userId: string): Promise<ViewHistory[]> {
    return this.viewHistoryService.findByUser(userId);
  }
}

