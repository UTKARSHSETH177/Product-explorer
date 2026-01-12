import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CacheModule } from '@nestjs/cache-manager';
import { ProductController } from './product.controller';
import { ProductService } from './product.service';
import { RecommendationService } from './recommendation.service';
import { Product } from '../../entities/product.entity';
import { ProductDetail } from '../../entities/product-detail.entity';
import { Review } from '../../entities/review.entity';
import { redisConfig } from '../../config/redis.config';

@Module({
  imports: [
    TypeOrmModule.forFeature([Product, ProductDetail, Review]),
    CacheModule.registerAsync(redisConfig),
  ],
  controllers: [ProductController],
  providers: [ProductService, RecommendationService],
  exports: [ProductService, RecommendationService],
})
export class ProductModule {}

