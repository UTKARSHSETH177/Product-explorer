import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from '../../entities/product.entity';
import { ProductDetail } from '../../entities/product-detail.entity';

@Injectable()
export class RecommendationService {
  constructor(
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    @InjectRepository(ProductDetail)
    private productDetailRepository: Repository<ProductDetail>,
  ) {}

  /**
   * Content-based recommendation based on product similarity
   * Recommends products with similar category, author, or ratings
   */
  async getContentBasedRecommendations(
    productId: string,
    limit = 5,
  ): Promise<Product[]> {
    const product = await this.productRepository.findOne({
      where: { id: productId },
      relations: ['category', 'detail'],
    });

    if (!product) {
      return [];
    }

    const recommendations: Array<{ product: Product; score: number }> = [];

    // Find products with same category
    if (product.category_id) {
      const categoryProducts = await this.productRepository.find({
        where: { category_id: product.category_id },
        relations: ['category', 'detail'],
        take: limit * 2, // Get more to filter later
      });

      for (const candidate of categoryProducts) {
        if (candidate.id === productId) continue;

        let score = 0;

        // Category match
        if (candidate.category_id === product.category_id) {
          score += 3;
        }

        // Author match
        if (product.author && candidate.author && candidate.author.toLowerCase() === product.author.toLowerCase()) {
          score += 4;
        }

        // Similar rating
        if (product.detail?.ratings_avg && candidate.detail?.ratings_avg) {
          const ratingDiff = Math.abs(product.detail.ratings_avg - candidate.detail.ratings_avg);
          if (ratingDiff <= 0.5) {
            score += 2;
          }
        }

        // Similar price range
        if (product.price && candidate.price) {
          const priceDiff = Math.abs(product.price - candidate.price) / product.price;
          if (priceDiff <= 0.3) {
            score += 1;
          }
        }

        // Same publisher
        if (product.detail?.publisher && candidate.detail?.publisher &&
            product.detail.publisher === candidate.detail.publisher) {
          score += 1;
        }

        if (score > 0) {
          recommendations.push({ product: candidate, score });
        }
      }
    }

    // Sort by score and return top recommendations
    recommendations.sort((a, b) => b.score - a.score);

    return recommendations.slice(0, limit).map((r) => r.product);
  }

  /**
   * Popular products based on ratings and review count
   */
  async getPopularProducts(limit = 10): Promise<Product[]> {
    const products = await this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.detail', 'detail')
      .leftJoinAndSelect('product.category', 'category')
      .where('detail.ratings_avg IS NOT NULL')
      .andWhere('detail.reviews_count > 0')
      .orderBy('detail.ratings_avg', 'DESC')
      .addOrderBy('detail.reviews_count', 'DESC')
      .take(limit)
      .getMany();

    return products;
  }

  /**
   * Recently added products
   */
  async getRecentProducts(limit = 10): Promise<Product[]> {
    const products = await this.productRepository.find({
      relations: ['category', 'detail'],
      order: { created_at: 'DESC' },
      take: limit,
    });

    return products;
  }

  /**
   * Products similar to user's viewing history
   */
  async getPersonalizedRecommendations(
    categoryIds: string[],
    authorNames: string[],
    limit = 10,
  ): Promise<Product[]> {
    if (categoryIds.length === 0 && authorNames.length === 0) {
      return this.getPopularProducts(limit);
    }

    const queryBuilder = this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.category', 'category')
      .leftJoinAndSelect('product.detail', 'detail');

    if (categoryIds.length > 0) {
      queryBuilder.orWhere('product.category_id IN (:...categoryIds)', {
        categoryIds,
      });
    }

    if (authorNames.length > 0) {
      const authorConditions = authorNames.map(
        (author, index) => `product.author ILIKE :author${index}`,
      );
      queryBuilder.orWhere(`(${authorConditions.join(' OR ')})`);

      authorNames.forEach((author, index) => {
        queryBuilder.setParameter(`author${index}`, `%${author}%`);
      });
    }

    const products = await queryBuilder
      .orderBy('product.created_at', 'DESC')
      .take(limit)
      .getMany();

    return products;
  }
}

