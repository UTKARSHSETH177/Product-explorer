import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  const configService = app.get(ConfigService);
  const port = configService.get<number>('PORT', 3001);
  const corsOrigin = configService.get<string>('CORS_ORIGIN', 'http://localhost:3000');
  const nodeEnv = configService.get<string>('NODE_ENV', 'development');

  // CORS configuration
  app.enableCors({
    origin: corsOrigin.split(',').map((origin) => origin.trim()),
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  app.setGlobalPrefix('api/v1');

  // Swagger API documentation
  if (nodeEnv !== 'production') {
    const config = new DocumentBuilder()
      .setTitle('World of Books Explorer API')
      .setDescription('Production-ready product exploration platform API with on-demand scraping')
      .setVersion('1.0')
      .addBearerAuth()
      .addTag('Navigation', 'Navigation headings endpoints')
      .addTag('Categories', 'Category endpoints')
      .addTag('Products', 'Product endpoints')
      .addTag('Scraping', 'Web scraping endpoints')
      .addTag('View History', 'User browsing history endpoints')
      .build();
    
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, document, {
      customSiteTitle: 'World of Books API Docs',
      customCss: '.swagger-ui .topbar { display: none }',
    });
    
    console.log(`📚 Swagger docs available at http://localhost:${port}/api/docs`);
  }

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
      disableErrorMessages: nodeEnv === 'production',
    }),
  );

  await app.listen(port);
  console.log(`🚀 Backend server running on http://localhost:${port}/api`);
  console.log(`📊 Environment: ${nodeEnv}`);
}

bootstrap();

