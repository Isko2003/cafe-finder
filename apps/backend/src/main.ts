import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  // One proxy hop, so the limiter keys on the forwarded client IP.
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.enableCors({
    origin: ['https://cafe-finder-c.vercel.app', 'http://localhost:4200'],
  });
  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
