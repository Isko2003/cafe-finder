import { BadRequestException } from '@nestjs/common';
import { CafesController } from './cafes.controller';
import { CafesService } from './cafes.service';

describe('CafesController', () => {
  const findNearby = jest.fn();
  const controller = new CafesController({
    findNearby,
  } as unknown as CafesService);

  beforeEach(() => {
    findNearby.mockReset();
    findNearby.mockResolvedValue([]);
  });

  it('passes parsed numbers to the service', async () => {
    await controller.getNearby('40.4', '49.8', '1000');

    expect(findNearby).toHaveBeenCalledWith(40.4, 49.8, 1000);
  });

  it('uses the default radius', async () => {
    await controller.getNearby('40.4', '49.8');

    expect(findNearby).toHaveBeenCalledWith(40.4, 49.8, 1500);
  });

  it.each([
    ['', '49.8', '1000'],
    ['91', '49.8', '1000'],
    ['40.4', 'abc', '1000'],
    ['40.4', '49.8', '99'],
    ['40.4', '49.8', '150.5'],
  ])('rejects lat=%s lng=%s radius=%s', async (lat, lng, radius) => {
    await expect(controller.getNearby(lat, lng, radius)).rejects.toThrow(
      BadRequestException,
    );
    expect(findNearby).not.toHaveBeenCalled();
  });
});
