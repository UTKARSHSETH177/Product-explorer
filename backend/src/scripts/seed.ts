import { DataSource } from 'typeorm';
import { AppDataSource } from '../config/data-source';
import { Navigation } from '../entities/navigation.entity';
import { Category } from '../entities/category.entity';
import { Product } from '../entities/product.entity';
import { ProductDetail } from '../entities/product-detail.entity';
import { Review } from '../entities/review.entity';

async function seed() {
  try {
    console.log('Initializing database connection...');
    await AppDataSource.initialize();

    console.log('Clearing existing data...');
    // Use TRUNCATE ... CASCADE to remove all rows while honoring FK constraints
    await AppDataSource.query('TRUNCATE TABLE "review", "product_detail", "product", "category", "navigation" CASCADE');

    console.log('Seeding navigation...');
    const navigationRepo = AppDataSource.getRepository(Navigation);
    const navigation1 = navigationRepo.create({
      title: 'Books',
      slug: 'books',
      url: 'https://www.worldofbooks.com/books',
      last_scraped_at: new Date(),
    });
    const navigation2 = navigationRepo.create({
      title: 'Children\'s Books',
      slug: 'childrens-books',
      url: 'https://www.worldofbooks.com/childrens-books',
      last_scraped_at: new Date(),
    });
    const navigation3 = navigationRepo.create({
      title: 'Fiction',
      slug: 'fiction',
      url: 'https://www.worldofbooks.com/fiction',
      last_scraped_at: new Date(),
    });

    const savedNavigations = await navigationRepo.save([navigation1, navigation2, navigation3]);
    console.log(`Created ${savedNavigations.length} navigation items`);

    console.log('Seeding categories...');
    const categoryRepo = AppDataSource.getRepository(Category);
    const categories = [];

    for (const nav of savedNavigations) {
      const cat1 = categoryRepo.create({
        navigation_id: nav.id,
        title: `${nav.title} - Category 1`,
        slug: `${nav.slug}-category-1`,
        url: `${nav.url}/category-1`,
        product_count: 0,
        last_scraped_at: new Date(),
      });
      const cat2 = categoryRepo.create({
        navigation_id: nav.id,
        title: `${nav.title} - Category 2`,
        slug: `${nav.slug}-category-2`,
        url: `${nav.url}/category-2`,
        product_count: 0,
        last_scraped_at: new Date(),
      });
      categories.push(cat1, cat2);
    }

    const savedCategories = await categoryRepo.save(categories);
    console.log(`Created ${savedCategories.length} categories`);

    console.log('Seeding products...');
    const productRepo = AppDataSource.getRepository(Product);
    const products = [];

    for (const category of savedCategories.slice(0, 3)) {
      for (let i = 1; i <= 5; i++) {
        const sourceId = `sample-product-${category.slug}-${i}`;
        const product = productRepo.create({
          source_id: sourceId,
          title: `Sample Book ${i} - ${category.title}`,
          author: `Author ${i}`,
          price: Math.random() * 50 + 10,
          currency: 'USD',
          image_url: `https://via.placeholder.com/300x400?text=Book+${i}`,
          source_url: `https://www.worldofbooks.com/products/${sourceId}`,
          category_id: category.id,
          last_scraped_at: new Date(),
        });
        products.push(product);
      }
    }

    const savedProducts = await productRepo.save(products);
    console.log(`Created ${savedProducts.length} products`);

    console.log('Seeding product details...');
    const detailRepo = AppDataSource.getRepository(ProductDetail);
    const details = [];

    for (const product of savedProducts.slice(0, 10)) {
      const detail = detailRepo.create({
        product_id: product.id,
        description: `This is a sample description for ${product.title}. It contains interesting content and details about the book.`,
        specs: {
          pages: Math.floor(Math.random() * 500) + 200,
          language: 'English',
          format: 'Paperback',
        },
        ratings_avg: Math.random() * 2 + 3, // 3-5 rating
        reviews_count: Math.floor(Math.random() * 50) + 10,
        publisher: `Publisher ${Math.floor(Math.random() * 5) + 1}`,
        isbn: `978-0-${Math.floor(Math.random() * 1000000)}-${Math.floor(Math.random() * 100)}-${Math.floor(Math.random() * 10)}`,
        publication_date: new Date(2020 + Math.floor(Math.random() * 4), Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1),
        language: 'English',
        pages: Math.floor(Math.random() * 500) + 200,
      });
      details.push(detail);
    }

    await detailRepo.save(details);
    console.log(`Created ${details.length} product details`);

    console.log('Seeding reviews...');
    const reviewRepo = AppDataSource.getRepository(Review);
    const reviews = [];

    for (const product of savedProducts.slice(0, 10)) {
      const reviewCount = Math.floor(Math.random() * 3) + 2; // 2-4 reviews per product
      for (let i = 0; i < reviewCount; i++) {
        const review = reviewRepo.create({
          product_id: product.id,
          author: `Reviewer ${i + 1}`,
          rating: Math.floor(Math.random() * 2) + 4, // 4-5 rating
          text: `This is a sample review ${i + 1} for ${product.title}. Great book!`,
          title: `Review ${i + 1}`,
          review_date: new Date(2023 + Math.floor(Math.random() * 2), Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1),
        });
        reviews.push(review);
      }
    }

    await reviewRepo.save(reviews);
    console.log(`Created ${reviews.length} reviews`);

    console.log('✅ Seeding completed successfully!');
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  } finally {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
  }
}

seed();

