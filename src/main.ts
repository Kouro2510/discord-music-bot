import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger } from '@nestjs/common';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

async function bootstrap() {
    const logger = new Logger('Bootstrap');

    // Create NestJS application (headless, no HTTP server needed)
    const app = await NestFactory.createApplicationContext(AppModule, {
        logger: ['log', 'error', 'warn', 'debug'],
    });

    logger.log('🚀 Discord Music Bot started successfully!');
    logger.log('Press Ctrl+C to stop the bot');

    // Graceful shutdown
    process.on('SIGINT', async () => {
        logger.log('Shutting down gracefully...');
        await app.close();
        process.exit(0);
    });

    process.on('SIGTERM', async () => {
        logger.log('Shutting down gracefully...');
        await app.close();
        process.exit(0);
    });
}

bootstrap();
