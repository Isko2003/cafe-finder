import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  // One proxy hop, so the limiter keys on the forwarded client IP.
  app.set('trust proxy', 1);
  app.enableCors({
    origin: ['https://cafe-finder-tmqs.vercel.app', 'http://localhost:4200'],
  });
  await app.listen(3000);
}

bootstrap();
