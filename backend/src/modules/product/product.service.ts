import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { Repository, Like, ILike, Between } from 'typeorm';
import { Product } from '../../entities/product.entity';
import { ProductDetail } from '../../entities/product-detail.entity';
import { Review } from '../../entities/review.entity';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { ProductFilterDto } from '../../common/dto/filter.dto';
import { ProductSearchDto, SortField, SortOrder } from './product-search.dto';

export interface ProductListResponse {
  data: Product[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    @InjectRepository(ProductDetail)
    private productDetailRepository: Repository<ProductDetail>,
    @InjectRepository(Review)
    private reviewRepository: Repository<Review>,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {}

  async findAll(
    pagination: PaginationDto,
    filters: ProductFilterDto,
  ): Promise<ProductListResponse> {
    return this.searchProducts({ ...pagination, ...filters });
  }

  async searchProducts(searchDto: ProductSearchDto): Promise<ProductListResponse> {
    const {
      page = 1,
      limit = 20,
      search,
      category_id,
      author,
      min_price,
      max_price,
      min_rating,
      max_rating,
      publisher,
      isbn,
      sort_by = SortField.CREATED_AT,
      sort_order = SortOrder.DESC,
    } = searchDto;

    // Create cache key
    const cacheKey = `products:search:${JSON.stringify(searchDto)}`;
    
    // Try to get from cache
    const cached = await this.cacheManager.get<ProductListResponse>(cacheKey);
    if (cached) {
      return cached;
    }

    const skip = (page - 1) * limit;

    const queryBuilder = this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.category', 'category')
      .leftJoinAndSelect('product.detail', 'detail');

    // Apply filters
    if (category_id) {
      queryBuilder.andWhere('product.category_id = :categoryId', { categoryId: category_id });
    }

    if (search) {
      queryBuilder.andWhere(
        '(product.title ILIKE :search OR product.author ILIKE :search OR detail.description ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    if (author) {
      queryBuilder.andWhere('product.author ILIKE :author', { author: `%${author}%` });
    }

    if (min_price !== undefined || max_price !== undefined) {
      if (min_price !== undefined && max_price !== undefined) {
        queryBuilder.andWhere('product.price BETWEEN :minPrice AND :maxPrice', {
          minPrice: min_price,
          maxPrice: max_price,
        });
      } else if (min_price !== undefined) {
        queryBuilder.andWhere('product.price >= :minPrice', { minPrice: min_price });
      } else if (max_price !== undefined) {
        queryBuilder.andWhere('product.price <= :maxPrice', { maxPrice: max_price });
      }
    }

    if (min_rating !== undefined || max_rating !== undefined) {
      queryBuilder.andWhere('detail.ratings_avg IS NOT NULL');
      
      if (min_rating !== undefined && max_rating !== undefined) {
        queryBuilder.andWhere('detail.ratings_avg BETWEEN :minRating AND :maxRating', {
          minRating: min_rating,
          maxRating: max_rating,
        });
      } else if (min_rating !== undefined) {
        queryBuilder.andWhere('detail.ratings_avg >= :minRating', { minRating: min_rating });
      } else if (max_rating !== undefined) {
        queryBuilder.andWhere('detail.ratings_avg <= :maxRating', { maxRating: max_rating });
      }
    }

    if (publisher) {
      queryBuilder.andWhere('detail.publisher ILIKE :publisher', { publisher: `%${publisher}%` });
    }

    if (isbn) {
      queryBuilder.andWhere('detail.isbn = :isbn', { isbn });
    }

    // Apply sorting
    const sortFieldMap: Record<SortField, string> = {
      [SortField.TITLE]: 'product.title',
      [SortField.PRICE]: 'product.price',
      [SortField.RATING]: 'detail.ratings_avg',
      [SortField.CREATED_AT]: 'product.created_at',
    };

    queryBuilder.orderBy(sortFieldMap[sort_by], sort_order);

    // Get results
    const [data, total] = await queryBuilder.skip(skip).take(limit).getManyAndCount();

    const result: ProductListResponse = {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };

    // Cache the result for 5 minutes
    await this.cacheManager.set(cacheKey, result, 300000);

    return result;
  }

  async findOne(id: string): Promise<Product> {
    const product = await this.productRepository.findOne({
      where: { id },
      relations: ['category', 'detail', 'reviews'],
      order: { reviews: { created_at: 'DESC' } },
    });

    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }

    return product;
  }

  async findByCategory(
    categoryId: string,
    pagination: PaginationDto,
  ): Promise<ProductListResponse> {
    const { page = 1, limit = 20 } = pagination;
    const skip = (page - 1) * limit;

    const [data, total] = await this.productRepository.findAndCount({
      where: { category_id: categoryId },
      relations: ['category'],
      order: { created_at: 'DESC' },
      skip,
      take: limit,
    });

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getRelatedProducts(productId: string, limit = 5): Promise<Product[]> {
    const product = await this.productRepository.findOne({
      where: { id: productId },
    });

    if (!product) {
      return [];
    }

    return this.productRepository.find({
      where: [
        { category_id: product.category_id },
        { author: product.author },
      ],
      take: limit + 1, // +1 to exclude the current product
      order: { created_at: 'DESC' },
    }).then((products) =>
      products.filter((p) => p.id !== productId).slice(0, limit),
    );
  }
}

