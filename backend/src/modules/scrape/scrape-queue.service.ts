import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { ScrapeTargetType } from '../../entities/scrape-job.entity';

export interface ScrapeJobData {
  targetType: ScrapeTargetType;
  targetId?: string;
  targetUrl?: string;
  metadata?: Record<string, any>;
}

@Injectable()
export class ScrapeQueueService {
  private readonly logger = new Logger(ScrapeQueueService.name);

  constructor(
    @InjectQueue('scrape-queue')
    private scrapeQueue: Queue<ScrapeJobData>,
  ) {}

  async addNavigationScrapeJob(): Promise<void> {
    const job = await this.scrapeQueue.add('navigation', {
      targetType: ScrapeTargetType.NAVIGATION,
      targetUrl: 'https://www.worldofbooks.com',
    }, {
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 2000,
      },
      removeOnComplete: true,
      removeOnFail: false,
    });

    this.logger.log(`Added navigation scrape job ${job.id} to queue`);
  }

  async addCategoryScrapeJob(categoryId: string, categoryUrl?: string): Promise<void> {
    const job = await this.scrapeQueue.add('category', {
      targetType: ScrapeTargetType.CATEGORY,
      targetId: categoryId,
      targetUrl: categoryUrl,
    }, {
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 2000,
      },
      removeOnComplete: true,
      removeOnFail: false,
    });

    this.logger.log(`Added category scrape job ${job.id} for category ${categoryId} to queue`);
  }

  async addProductDetailScrapeJob(productId: string, productUrl?: string): Promise<void> {
    const job = await this.scrapeQueue.add('product-detail', {
      targetType: ScrapeTargetType.PRODUCT_DETAIL,
      targetId: productId,
      targetUrl: productUrl,
    }, {
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 2000,
      },
      removeOnComplete: true,
      removeOnFail: false,
    });

    this.logger.log(`Added product detail scrape job ${job.id} for product ${productId} to queue`);
  }

  async getJobStatus(jobId: string) {
    const job = await this.scrapeQueue.getJob(jobId);
    if (!job) {
      return null;
    }

    const state = await job.getState();
    const progress = job.progress();
    const result = job.returnvalue;
    const failedReason = job.failedReason;

    return {
      id: job.id,
      state,
      progress,
      result,
      failedReason,
      data: job.data,
      timestamp: job.timestamp,
    };
  }
}

