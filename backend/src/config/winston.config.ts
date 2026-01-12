import { WinstonModule } from 'nest-winston';
import * as winston from 'winston';
import * as DailyRotateFile from 'winston-daily-rotate-file';
import { ConfigService } from '@nestjs/config';

export const winstonConfig = (configService: ConfigService) => {
  const logDir = process.env.LOG_DIR || './logs';
  const nodeEnv = configService.get<string>('NODE_ENV', 'development');

  const transports: winston.transport[] = [
    // Console transport with colorized output
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
        winston.format.colorize(),
        winston.format.printf(({ level, message, timestamp, context, trace }) => {
          return `${timestamp} [${context}] ${level}: ${message}${trace ? `\n${trace}` : ''}`;
        }),
      ),
    }),
  ];

  // File transports for production
  if (nodeEnv === 'production') {
    // Error logs
    transports.push(
      new DailyRotateFile({
        filename: `${logDir}/error-%DATE%.log`,
        datePattern: 'YYYY-MM-DD',
        level: 'error',
        format: winston.format.combine(
          winston.format.timestamp(),
          winston.format.json(),
        ),
        maxSize: '20m',
        maxFiles: '14d',
      }),
    );

    // Combined logs
    transports.push(
      new DailyRotateFile({
        filename: `${logDir}/combined-%DATE%.log`,
        datePattern: 'YYYY-MM-DD',
        format: winston.format.combine(
          winston.format.timestamp(),
          winston.format.json(),
        ),
        maxSize: '20m',
        maxFiles: '14d',
      }),
    );
  }

  return WinstonModule.createLogger({
    transports,
    level: nodeEnv === 'production' ? 'info' : 'debug',
  });
};

