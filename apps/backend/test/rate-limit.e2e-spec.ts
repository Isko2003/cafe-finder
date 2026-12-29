import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { CafesService } from '../src/cafes/cafes.service';

describe('Rate limit (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(CafesService)
      .useValue({ findNearby: () => Promise.resolve([]) })
      .compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(() => app.close());

  it('returns 429 after 60 requests in a minute', async () => {
    const get = () =>
      request(app.getHttpServer()).get('/cafes/nearby?lat=40&lng=49');
    for (let i = 0; i < 60; i++) await get().expect(200);
    await get().expect(429);
  });
});
