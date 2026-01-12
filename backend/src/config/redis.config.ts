import { CacheModuleAsyncOptions } from '@nestjs/cache-manager';
import { ConfigModule, ConfigService } from '@nestjs/config';

export const redisConfig: CacheModuleAsyncOptions = {
  imports: [ConfigModule],
  useFactory: async (configService: ConfigService) => {
    // Use in-memory cache by default
    // For production with Redis, use a Redis store implementation
    // Redis can be configured separately for BullMQ queue system
    const ttl = configService.get<number>('SCRAPE_CACHE_TTL', 3600) * 1000; // Convert to ms
    
    return {
      store: 'memory', // In-memory cache (can be extended to Redis later)
      ttl,
      max: 1000, // Maximum number of items in cache
    };
  },
  inject: [ConfigService],
  isGlobal: true,
};

