import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as playwright from 'playwright';
import { ScrapeJob, ScrapeJobStatus, ScrapeTargetType } from '../../entities/scrape-job.entity';
import { Navigation } from '../../entities/navigation.entity';
import { Category } from '../../entities/category.entity';
import { Product } from '../../entities/product.entity';
import { ProductDetail } from '../../entities/product-detail.entity';
import { Review } from '../../entities/review.entity';

@Injectable()
export class ScrapeService {
  private readonly logger = new Logger(ScrapeService.name);
  private readonly baseUrl = 'https://www.worldofbooks.com';
  private readonly scrapeDelay: number;
  private readonly cacheTTL: number;

  constructor(
    @InjectRepository(ScrapeJob)
    private scrapeJobRepository: Repository<ScrapeJob>,
    @InjectRepository(Navigation)
    private navigationRepository: Repository<Navigation>,
    @InjectRepository(Category)
    private categoryRepository: Repository<Category>,
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    @InjectRepository(ProductDetail)
    private productDetailRepository: Repository<ProductDetail>,
    @InjectRepository(Review)
    private reviewRepository: Repository<Review>,
    private configService: ConfigService,
  ) {
    this.scrapeDelay = this.configService.get<number>('SCRAPE_DELAY_MS', 1000);
    this.cacheTTL = this.configService.get<number>('SCRAPE_CACHE_TTL', 3600);
  }

  async scrapeNavigation(): Promise<Navigation[]> {
    const job = await this.createScrapeJob(
      `${this.baseUrl}`,
      ScrapeTargetType.NAVIGATION,
    );

    try {
      job.status = ScrapeJobStatus.RUNNING;
      job.started_at = new Date();
      await this.scrapeJobRepository.save(job);

      const browser = await playwright.chromium.launch({ headless: true });
      const context = await browser.newContext({
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      });
      const page = await context.newPage();

      await page.goto(this.baseUrl, { waitUntil: 'networkidle' });
      await this.delay(this.scrapeDelay);

      // Extract navigation headings
      const navigationItems = await page.evaluate(() => {
        const navSelectors = [
          'nav a',
          'header nav a',
          '.navigation a',
          '[data-testid="nav-link"]',
        ];

        const items: Array<{ title: string; url: string; slug: string }> = [];
        const links = document.querySelectorAll('nav a, header a, .menu a');

        links.forEach((link) => {
          const href = (link as HTMLAnchorElement).href;
          const text = link.textContent?.trim();
          
          if (text && href && !items.find((item) => item.url === href)) {
            const slug = text.toLowerCase().replace(/[^a-z0-9]+/g, '-');
            items.push({
              title: text,
              url: href,
              slug: slug,
            });
          }
        });

        return items.slice(0, 20); // Limit to top navigation items
      });

      await browser.close();

      // Save navigation items to database
      const savedItems: Navigation[] = [];
      for (const item of navigationItems) {
        if (!item.url.includes('worldofbooks.com')) continue;

        const existing = await this.navigationRepository.findOne({
          where: { slug: item.slug },
        });

        if (existing) {
          existing.title = item.title;
          existing.url = item.url;
          existing.last_scraped_at = new Date();
          await this.navigationRepository.save(existing);
          savedItems.push(existing);
        } else {
          const navigation = this.navigationRepository.create({
            title: item.title,
            slug: item.slug,
            url: item.url,
            last_scraped_at: new Date(),
          });
          await this.navigationRepository.save(navigation);
          savedItems.push(navigation);
        }
      }

      job.status = ScrapeJobStatus.COMPLETED;
      job.finished_at = new Date();
      job.metadata = { items_scraped: savedItems.length };
      await this.scrapeJobRepository.save(job);

      return savedItems;
    } catch (error) {
      this.logger.error(`Navigation scrape failed: ${error.message}`, error.stack);
      job.status = ScrapeJobStatus.FAILED;
      job.finished_at = new Date();
      job.error_log = error.message;
      await this.scrapeJobRepository.save(job);
      throw error;
    }
  }

  async scrapeCategory(categoryId: string): Promise<Product[]> {
    const category = await this.categoryRepository.findOne({
      where: { id: categoryId },
    });

    if (!category) {
      throw new Error(`Category ${categoryId} not found`);
    }

    // Check cache
    if (
      category.last_scraped_at &&
      (Date.now() - category.last_scraped_at.getTime()) / 1000 < this.cacheTTL
    ) {
      this.logger.log(`Using cached data for category ${categoryId}`);
      return this.productRepository.find({
        where: { category_id: categoryId },
        take: 50,
      });
    }

    const job = await this.createScrapeJob(
      category.url || `${this.baseUrl}/categories/${category.slug}`,
      ScrapeTargetType.CATEGORY,
      { category_id: categoryId },
    );

    try {
      job.status = ScrapeJobStatus.RUNNING;
      job.started_at = new Date();
      await this.scrapeJobRepository.save(job);

      const browser = await playwright.chromium.launch({ headless: true });
      const context = await browser.newContext({
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      });
      const page = await context.newPage();

      const urlToScrape = category.url || `${this.baseUrl}/categories/${category.slug}`;
      await page.goto(urlToScrape, { waitUntil: 'networkidle' });
      await this.delay(this.scrapeDelay);

      // Extract products
      const products = await page.evaluate(() => {
        const productItems: Array<{
          source_id: string;
          title: string;
          author: string;
          price: number;
          image_url: string;
          source_url: string;
        }> = [];

        // Try multiple selectors for product cards
        const productSelectors = [
          '.product-card',
          '.product-item',
          '[data-testid="product"]',
          '.book-card',
          'article.product',
        ];

        let productElements: NodeListOf<Element> | Element[] = [];

        for (const selector of productSelectors) {
          productElements = document.querySelectorAll(selector);
          if (productElements.length > 0) break;
        }

        // Fallback: look for common product patterns
        if (productElements.length === 0) {
          productElements = Array.from(document.querySelectorAll('a[href*="/product"], a[href*="/book"]'));
        }

        productElements.forEach((element) => {
          try {
            const link = element.querySelector('a') || (element as HTMLAnchorElement);
            const href = link?.href || '';
            
            if (!href) return;

            const titleEl = element.querySelector('h2, h3, .title, [data-title]') || element;
            const title = titleEl.textContent?.trim() || 'Untitled';

            const authorEl = element.querySelector('.author, [data-author]');
            const author = authorEl?.textContent?.trim() || null;

            const priceEl = element.querySelector('.price, [data-price], .cost');
            const priceText = priceEl?.textContent?.trim() || '';
            const priceMatch = priceText.match(/[\d.]+/);
            const price = priceMatch ? parseFloat(priceMatch[0]) : null;

            const imgEl = element.querySelector('img');
            const imageUrl = imgEl?.src || imgEl?.getAttribute('data-src') || null;

            // Generate source_id from URL or title
            const sourceId = href.split('/').pop()?.split('?')[0] || 
                           title.toLowerCase().replace(/[^a-z0-9]+/g, '-').substring(0, 50);

            if (title && sourceId) {
              productItems.push({
                source_id: sourceId,
                title: title.substring(0, 500),
                author: author?.substring(0, 255) || null,
                price: price || null,
                image_url: imageUrl || null,
                source_url: href.startsWith('http') ? href : `https://www.worldofbooks.com${href}`,
              });
            }
          } catch (err) {
            console.error('Error extracting product:', err);
          }
        });

        return productItems.slice(0, 50); // Limit products per page
      });

      await browser.close();

      // Save products to database
      const savedProducts: Product[] = [];
      for (const productData of products) {
        // Check if product already exists
        let product = await this.productRepository.findOne({
          where: { source_id: productData.source_id },
        });

        if (!product) {
          product = this.productRepository.create({
            ...productData,
            category_id: categoryId,
            currency: 'USD',
            last_scraped_at: new Date(),
          });
        } else {
          // Update existing product
          product.title = productData.title;
          product.author = productData.author;
          product.price = productData.price;
          product.image_url = productData.image_url;
          product.source_url = productData.source_url;
          product.category_id = categoryId;
          product.last_scraped_at = new Date();
        }

        await this.productRepository.save(product);
        savedProducts.push(product);
      }

      // Update category
      category.product_count = savedProducts.length;
      category.last_scraped_at = new Date();
      await this.categoryRepository.save(category);

      job.status = ScrapeJobStatus.COMPLETED;
      job.finished_at = new Date();
      job.metadata = { products_scraped: savedProducts.length };
      await this.scrapeJobRepository.save(job);

      return savedProducts;
    } catch (error) {
      this.logger.error(`Category scrape failed: ${error.message}`, error.stack);
      job.status = ScrapeJobStatus.FAILED;
      job.finished_at = new Date();
      job.error_log = error.message;
      await this.scrapeJobRepository.save(job);
      throw error;
    }
  }

  async scrapeProductDetail(productId: string): Promise<ProductDetail> {
    const product = await this.productRepository.findOne({
      where: { id: productId },
      relations: ['detail'],
    });

    if (!product) {
      throw new Error(`Product ${productId} not found`);
    }

    // Check cache
    if (
      product.last_scraped_at &&
      (Date.now() - product.last_scraped_at.getTime()) / 1000 < this.cacheTTL
    ) {
      this.logger.log(`Using cached data for product ${productId}`);
      if (product.detail) {
        return product.detail;
      }
    }

    const job = await this.createScrapeJob(
      product.source_url,
      ScrapeTargetType.PRODUCT_DETAIL,
      { product_id: productId },
    );

    try {
      job.status = ScrapeJobStatus.RUNNING;
      job.started_at = new Date();
      await this.scrapeJobRepository.save(job);

      const browser = await playwright.chromium.launch({ headless: true });
      const context = await browser.newContext({
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      });
      const page = await context.newPage();

      await page.goto(product.source_url, { waitUntil: 'networkidle' });
      await this.delay(this.scrapeDelay);

      // Extract product details
      const detailData = await page.evaluate(() => {
        const descriptionEl = document.querySelector('.description, .product-description, [data-description], #description');
        const description = descriptionEl?.textContent?.trim() || '';

        // Extract specs/metadata
        const specs: Record<string, any> = {};
        const specElements = document.querySelectorAll('.spec, .detail, .metadata, [data-spec]');
        specElements.forEach((el) => {
          const label = el.querySelector('label, dt, .label')?.textContent?.trim();
          const value = el.querySelector('span, dd, .value')?.textContent?.trim();
          if (label && value) {
            specs[label] = value;
          }
        });

        // Extract ISBN, Publisher, Publication Date
        const isbnEl = document.querySelector('[data-isbn], .isbn');
        const isbn = isbnEl?.textContent?.match(/[\d\-X]+/)?.[0] || null;

        const publisherEl = document.querySelector('[data-publisher], .publisher');
        const publisher = publisherEl?.textContent?.trim() || null;

        const pubDateEl = document.querySelector('[data-publication-date], .publication-date, .pub-date');
        const pubDate = pubDateEl?.textContent?.trim() || null;

        // Extract ratings
        const ratingEl = document.querySelector('.rating, [data-rating], .stars');
        const ratingText = ratingEl?.getAttribute('data-rating') || ratingEl?.textContent?.match(/[\d.]+/)?.[0];
        const ratingsAvg = ratingText ? parseFloat(ratingText) : null;

        // Extract reviews
        const reviewsEl = document.querySelector('.reviews, [data-reviews]');
        const reviewsText = reviewsEl?.textContent?.match(/[\d,]+/)?.[0];
        const reviewsCount = reviewsText ? parseInt(reviewsText.replace(/,/g, '')) : 0;

        // Extract individual reviews
        const reviewElements = document.querySelectorAll('.review, [data-review]');
        const reviews: Array<{
          author: string;
          rating: number;
          text: string;
          title?: string;
          date?: string;
        }> = [];

        reviewElements.forEach((reviewEl) => {
          const authorEl = reviewEl.querySelector('.author, [data-author], .reviewer');
          const author = authorEl?.textContent?.trim() || 'Anonymous';

          const ratingEl = reviewEl.querySelector('.rating, [data-rating], .stars');
          const ratingText = ratingEl?.getAttribute('data-rating') || 
                            ratingEl?.textContent?.match(/[\d.]+/)?.[0];
          const rating = ratingText ? parseInt(ratingText) : null;

          const textEl = reviewEl.querySelector('.text, .review-text, [data-text]');
          const text = textEl?.textContent?.trim() || '';

          const titleEl = reviewEl.querySelector('.title, .review-title');
          const title = titleEl?.textContent?.trim() || null;

          const dateEl = reviewEl.querySelector('.date, .review-date');
          const date = dateEl?.textContent?.trim() || null;

          if (text) {
            reviews.push({
              author,
              rating: rating || 0,
              text,
              title: title || undefined,
              date: date || undefined,
            });
          }
        });

        return {
          description,
          specs,
          isbn,
          publisher,
          publication_date: pubDate,
          ratings_avg: ratingsAvg,
          reviews_count: reviewsCount || reviews.length,
          reviews,
        };
      });

      await browser.close();

      // Save product detail
      let productDetail = product.detail;
      if (!productDetail) {
        productDetail = this.productDetailRepository.create({
          product_id: productId,
          description: detailData.description,
          specs: detailData.specs,
          isbn: detailData.isbn,
          publisher: detailData.publisher,
          publication_date: detailData.publication_date
            ? new Date(detailData.publication_date)
            : null,
          ratings_avg: detailData.ratings_avg,
          reviews_count: detailData.reviews_count,
        });
      } else {
        productDetail.description = detailData.description;
        productDetail.specs = detailData.specs;
        productDetail.isbn = detailData.isbn;
        productDetail.publisher = detailData.publisher;
        productDetail.publication_date = detailData.publication_date
          ? new Date(detailData.publication_date)
          : null;
        productDetail.ratings_avg = detailData.ratings_avg;
        productDetail.reviews_count = detailData.reviews_count;
      }

      await this.productDetailRepository.save(productDetail);

      // Save reviews
      if (detailData.reviews && detailData.reviews.length > 0) {
        // Delete existing reviews to avoid duplicates
        await this.reviewRepository.delete({ product_id: productId });

        for (const reviewData of detailData.reviews) {
          const review = this.reviewRepository.create({
            product_id: productId,
            author: reviewData.author,
            rating: reviewData.rating,
            text: reviewData.text,
            title: reviewData.title,
            review_date: reviewData.date ? new Date(reviewData.date) : null,
          });
          await this.reviewRepository.save(review);
        }
      }

      // Update product
      product.last_scraped_at = new Date();
      await this.productRepository.save(product);

      job.status = ScrapeJobStatus.COMPLETED;
      job.finished_at = new Date();
      job.metadata = {
        reviews_scraped: detailData.reviews?.length || 0,
        has_description: !!detailData.description,
      };
      await this.scrapeJobRepository.save(job);

      return productDetail;
    } catch (error) {
      this.logger.error(`Product detail scrape failed: ${error.message}`, error.stack);
      job.status = ScrapeJobStatus.FAILED;
      job.finished_at = new Date();
      job.error_log = error.message;
      await this.scrapeJobRepository.save(job);
      throw error;
    }
  }

  private async createScrapeJob(
    url: string,
    targetType: ScrapeTargetType,
    metadata?: Record<string, any>,
  ): Promise<ScrapeJob> {
    const job = this.scrapeJobRepository.create({
      target_url: url,
      target_type: targetType,
      status: ScrapeJobStatus.PENDING,
      metadata,
    });
    return this.scrapeJobRepository.save(job);
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

