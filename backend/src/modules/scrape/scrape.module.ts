import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bull';
import { ScrapeController } from './scrape.controller';
import { ScrapeService } from './scrape.service';
import { ScrapeQueueService } from './scrape-queue.service';
import { ScrapeProcessor } from './scrape.processor';
import { ScrapeJob } from '../../entities/scrape-job.entity';
import { Navigation } from '../../entities/navigation.entity';
import { Category } from '../../entities/category.entity';
import { Product } from '../../entities/product.entity';
import { ProductDetail } from '../../entities/product-detail.entity';
import { Review } from '../../entities/review.entity';
import { bullConfig } from '../../config/bull.config';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ScrapeJob,
      Navigation,
      Category,
      Product,
      ProductDetail,
      Review,
    ]),
    BullModule.forRootAsync(bullConfig),
    BullModule.registerQueue({
      name: 'scrape-queue',
    }),
  ],
  controllers: [ScrapeController],
  providers: [ScrapeService, ScrapeQueueService, ScrapeProcessor],
  exports: [ScrapeService, ScrapeQueueService],
})
export class ScrapeModule {}

