import { NotFoundException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { of, throwError } from 'rxjs';
import { CafesService } from './cafes.service';

const feature = {
  properties: { place_id: 'abc', formatted: 'Baku' },
  geometry: { coordinates: [49.8, 40.4] },
};

describe('CafesService', () => {
  let service: CafesService;
  const get = jest.fn();

  beforeEach(async () => {
    get.mockReset();
    get.mockReturnValue(of({ data: { features: [feature] } }));

    const moduleRef = await Test.createTestingModule({
      providers: [
        CafesService,
        { provide: HttpService, useValue: { get } },
        { provide: ConfigService, useValue: { get: () => 'test-key' } },
      ],
    }).compile();

    service = moduleRef.get(CafesService);
  });

  it('asks for the nearest cafes inside the radius', async () => {
    await service.findNearby(40.4, 49.8, 1000);

    const [, options] = get.mock.calls[0] as [
      string,
      { params: Record<string, unknown> },
    ];
    expect(options.params).toMatchObject({
      filter: 'circle:49.8,40.4,1000',
      bias: 'proximity:49.8,40.4',
      limit: 20,
    });
  });

  it('maps a feature and fills in missing fields', async () => {
    const cafes = await service.findNearby(40.4, 49.8);

    expect(cafes).toEqual([
      {
        id: 'abc',
        name: 'Adsız kafe',
        lat: 40.4,
        lng: 49.8,
        address: 'Baku',
        website: null,
        phone: null,
        openingHours: null,
      },
    ]);
  });

  it('serves a repeated search from the cache', async () => {
    await service.findNearby(40.4, 49.8);
    await service.findNearby(40.4, 49.8);

    expect(get).toHaveBeenCalledTimes(1);
  });

  it('maps place details using the property coordinates', async () => {
    const properties = {
      feature_type: 'details',
      place_id: 'abc',
      name: 'Test',
      formatted: 'Baku',
      lat: 40.4,
      lon: 49.8,
    };
    get.mockReturnValue(of({ data: { features: [{ properties }] } }));

    await expect(service.findById('abc')).resolves.toMatchObject({
      id: 'abc',
      name: 'Test',
      lat: 40.4,
      lng: 49.8,
    });
  });

  it('reports an invalid place id as not found', async () => {
    get.mockReturnValue(throwError(() => ({ response: { status: 400 } })));

    await expect(service.findById('abc')).rejects.toThrow(NotFoundException);
  });

  it('reports a response without details as not found', async () => {
    get.mockReturnValue(of({ data: { features: [] } }));

    await expect(service.findById('abc')).rejects.toThrow(NotFoundException);
  });
});
