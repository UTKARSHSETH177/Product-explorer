import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Query,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery } from '@nestjs/swagger';
import { ProductService, ProductListResponse } from './product.service';
import { RecommendationService } from './recommendation.service';
import { Product } from '../../entities/product.entity';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { ProductFilterDto } from '../../common/dto/filter.dto';
import { ProductSearchDto } from './product-search.dto';

@ApiTags('Products')
@Controller('products')
export class ProductController {
  constructor(
    private readonly productService: ProductService,
    private readonly recommendationService: RecommendationService,
  ) {}

  @Get('search')
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  @ApiOperation({ summary: 'Search products with advanced filters' })
  @ApiResponse({ status: 200, description: 'Products found' })
  async search(@Query() searchDto: ProductSearchDto): Promise<ProductListResponse> {
    return this.productService.searchProducts(searchDto);
  }

  @Get()
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  @ApiOperation({ summary: 'Get all products with basic filters' })
  @ApiResponse({ status: 200, description: 'Products retrieved' })
  async findAll(
    @Query() pagination: PaginationDto,
    @Query() filters: ProductFilterDto,
  ): Promise<ProductListResponse> {
    return this.productService.searchProducts({ ...pagination, ...filters });
  }

  @Get('category/:categoryId')
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async findByCategory(
    @Param('categoryId', ParseUUIDPipe) categoryId: string,
    @Query() pagination: PaginationDto,
  ): Promise<ProductListResponse> {
    return this.productService.findByCategory(categoryId, pagination);
  }

  @Get(':id')
  async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<Product> {
    return this.productService.findOne(id);
  }

  @Get(':id/related')
  @ApiOperation({ summary: 'Get related products (content-based recommendations)' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Related products retrieved' })
  async getRelatedProducts(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('limit') limit?: number,
  ): Promise<Product[]> {
    const limitNum = limit ? parseInt(limit.toString()) : 5;
    return this.recommendationService.getContentBasedRecommendations(id, limitNum);
  }

  @Get('recommendations/popular')
  @ApiOperation({ summary: 'Get popular products based on ratings' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Popular products retrieved' })
  async getPopularProducts(@Query('limit') limit?: number): Promise<Product[]> {
    const limitNum = limit ? parseInt(limit.toString()) : 10;
    return this.recommendationService.getPopularProducts(limitNum);
  }

  @Get('recommendations/recent')
  @ApiOperation({ summary: 'Get recently added products' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Recent products retrieved' })
  async getRecentProducts(@Query('limit') limit?: number): Promise<Product[]> {
    const limitNum = limit ? parseInt(limit.toString()) : 10;
    return this.recommendationService.getRecentProducts(limitNum);
  }
}


