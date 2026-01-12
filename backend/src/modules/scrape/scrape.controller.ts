import {
  Controller,
  Get,
  Post,
  Param,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
  Query,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery } from '@nestjs/swagger';
import { ScrapeService } from './scrape.service';
import { ScrapeQueueService } from './scrape-queue.service';
import { Navigation } from '../../entities/navigation.entity';
import { Category } from '../../entities/category.entity';
import { Product } from '../../entities/product.entity';
import { ProductDetail } from '../../entities/product-detail.entity';

@ApiTags('Scraping')
@Controller('scrape')
export class ScrapeController {
  constructor(
    private readonly scrapeService: ScrapeService,
    private readonly scrapeQueueService: ScrapeQueueService,
  ) {}

  @Post('navigation')
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiOperation({ summary: 'Trigger navigation scrape (queued)' })
  @ApiResponse({ status: 202, description: 'Scrape job queued successfully' })
  @ApiQuery({ name: 'sync', required: false, type: Boolean, description: 'Run synchronously (default: false)' })
  async scrapeNavigation(@Query('sync') sync?: string): Promise<{ message: string; jobId?: string }> {
    const isSync = sync === 'true';
    
    if (isSync) {
      // Run synchronously for immediate response
      const result = await this.scrapeService.scrapeNavigation();
      return { message: `Scraped ${result.length} navigation items synchronously` };
    }

    // Queue the job for async processing
    await this.scrapeQueueService.addNavigationScrapeJob();
    return { message: 'Navigation scrape job queued successfully' };
  }

  @Post('category/:categoryId')
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiOperation({ summary: 'Trigger category scrape (queued)' })
  @ApiParam({ name: 'categoryId', type: 'string', format: 'uuid' })
  @ApiResponse({ status: 202, description: 'Scrape job queued successfully' })
  @ApiQuery({ name: 'sync', required: false, type: Boolean })
  async scrapeCategory(
    @Param('categoryId', ParseUUIDPipe) categoryId: string,
    @Query('sync') sync?: string,
  ): Promise<{ message: string; jobId?: string; products?: number }> {
    const isSync = sync === 'true';
    
    if (isSync) {
      const result = await this.scrapeService.scrapeCategory(categoryId);
      return { message: `Scraped ${result.length} products synchronously`, products: result.length };
    }

    await this.scrapeQueueService.addCategoryScrapeJob(categoryId);
    return { message: 'Category scrape job queued successfully' };
  }

  @Post('product/:productId')
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiOperation({ summary: 'Trigger product detail scrape (queued)' })
  @ApiParam({ name: 'productId', type: 'string', format: 'uuid' })
  @ApiResponse({ status: 202, description: 'Scrape job queued successfully' })
  @ApiQuery({ name: 'sync', required: false, type: Boolean })
  async scrapeProductDetail(
    @Param('productId', ParseUUIDPipe) productId: string,
    @Query('sync') sync?: string,
  ): Promise<{ message: string; jobId?: string; detail?: ProductDetail }> {
    const isSync = sync === 'true';
    
    if (isSync) {
      const result = await this.scrapeService.scrapeProductDetail(productId);
      return { message: 'Product detail scraped successfully', detail: result };
    }

    await this.scrapeQueueService.addProductDetailScrapeJob(productId);
    return { message: 'Product detail scrape job queued successfully' };
  }

  @Get('job/:jobId')
  @ApiOperation({ summary: 'Get scrape job status' })
  @ApiParam({ name: 'jobId', type: 'string' })
  @ApiResponse({ status: 200, description: 'Job status retrieved' })
  async getJobStatus(@Param('jobId') jobId: string) {
    const status = await this.scrapeQueueService.getJobStatus(jobId);
    if (!status) {
      throw new BadRequestException(`Job ${jobId} not found`);
    }
    return status;
  }
}

