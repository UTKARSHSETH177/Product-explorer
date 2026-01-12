import { Processor, Process } from '@nestjs/bull';
import { Job } from 'bull';
import { Logger } from '@nestjs/common';
import { ScrapeService } from './scrape.service';
import { ScrapeTargetType } from '../../entities/scrape-job.entity';

export interface ScrapeJobData {
  targetType: ScrapeTargetType;
  targetId?: string;
  targetUrl?: string;
  metadata?: Record<string, any>;
}

@Processor('scrape-queue')
export class ScrapeProcessor {
  private readonly logger = new Logger(ScrapeProcessor.name);

  constructor(private readonly scrapeService: ScrapeService) {}

  @Process('navigation')
  async handleNavigationScrape(job: Job<ScrapeJobData>) {
    this.logger.log(`Processing navigation scrape job ${job.id}`);
    try {
      const result = await this.scrapeService.scrapeNavigation();
      this.logger.log(`Navigation scrape job ${job.id} completed: ${result.length} items`);
      return result;
    } catch (error) {
      this.logger.error(`Navigation scrape job ${job.id} failed: ${error.message}`, error.stack);
      throw error;
    }
  }

  @Process('category')
  async handleCategoryScrape(job: Job<ScrapeJobData>) {
    this.logger.log(`Processing category scrape job ${job.id}`);
    try {
      if (!job.data.targetId) {
        throw new Error('Category ID is required for category scrape');
      }
      const result = await this.scrapeService.scrapeCategory(job.data.targetId);
      this.logger.log(`Category scrape job ${job.id} completed: ${result.length} products`);
      return result;
    } catch (error) {
      this.logger.error(`Category scrape job ${job.id} failed: ${error.message}`, error.stack);
      throw error;
    }
  }

  @Process('product-detail')
  async handleProductDetailScrape(job: Job<ScrapeJobData>) {
    this.logger.log(`Processing product detail scrape job ${job.id}`);
    try {
      if (!job.data.targetId) {
        throw new Error('Product ID is required for product detail scrape');
      }
      const result = await this.scrapeService.scrapeProductDetail(job.data.targetId);
      this.logger.log(`Product detail scrape job ${job.id} completed`);
      return result;
    } catch (error) {
      this.logger.error(`Product detail scrape job ${job.id} failed: ${error.message}`, error.stack);
      throw error;
    }
  }
}

