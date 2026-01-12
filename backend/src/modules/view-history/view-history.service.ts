import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IsString, IsOptional, IsObject, IsUUID } from 'class-validator';
import { ViewHistory } from '../../entities/view-history.entity';

export class CreateViewHistoryDto {
  @IsOptional()
  @IsUUID()
  user_id?: string;

  @IsString()
  session_id: string;

  @IsObject()
  path_json: Record<string, any>;

  @IsOptional()
  @IsString()
  path_name?: string;
}

@Injectable()
export class ViewHistoryService {
  constructor(
    @InjectRepository(ViewHistory)
    private viewHistoryRepository: Repository<ViewHistory>,
  ) {}

  async create(dto: CreateViewHistoryDto): Promise<ViewHistory> {
    const viewHistory = this.viewHistoryRepository.create(dto);
    return this.viewHistoryRepository.save(viewHistory);
  }

  async findBySession(sessionId: string): Promise<ViewHistory[]> {
    return this.viewHistoryRepository.find({
      where: { session_id: sessionId },
      order: { created_at: 'DESC' },
      take: 50,
    });
  }

  async findByUser(userId: string): Promise<ViewHistory[]> {
    return this.viewHistoryRepository.find({
      where: { user_id: userId },
      order: { created_at: 'DESC' },
      take: 100,
    });
  }
}

