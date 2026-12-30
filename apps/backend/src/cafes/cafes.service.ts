import {
  HttpException,
  Injectable,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { AxiosError, AxiosResponse } from 'axios';

export interface Cafe {
  id: string;
  name: string;
  lat: number;
  lng: number;
  address: string;
  website: string | null;
  phone: string | null;
  openingHours: string | null;
}

interface PlaceProperties {
  place_id: string;
  name?: string;
  formatted: string;
  website?: string;
  contact?: {
    phone?: string;
  };
  opening_hours?: string;
}

interface GeoapifyFeature {
  properties: PlaceProperties;
  geometry: {
    coordinates: [number, number];
  };
}

interface GeoapifyResponse {
  features: GeoapifyFeature[];
}

interface GeoapifyDetailsResponse {
  features: Array<{
    properties: PlaceProperties & {
      feature_type: string;
      lat: number;
      lon: number;
    };
  }>;
}

const CAFE_NOT_FOUND = 'Kafe tapılmadı.';

@Injectable()
export class CafesService {
  private readonly logger = new Logger(CafesService.name);
  private cache = new Map<string, { data: Cafe[]; expires: number }>();

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {}

  async findNearby(
    lat: number,
    lng: number,
    radius: number = 1500,
  ): Promise<Cafe[]> {
    const cacheKey = `${lat.toFixed(3)}_${lng.toFixed(3)}_${radius}`;
    const cached = this.cache.get(cacheKey);
    if (cached && cached.expires > Date.now()) {
      return cached.data;
    }

    const apiKey = this.getApiKey();

    let response: AxiosResponse<GeoapifyResponse>;
    try {
      response = await firstValueFrom(
        this.httpService.get<GeoapifyResponse>(
          'https://api.geoapify.com/v2/places',
          {
            timeout: 8000,
            params: {
              categories: 'catering.cafe',
              filter: `circle:${lng},${lat},${radius}`,
              bias: `proximity:${lng},${lat}`,
              limit: 20,
              apiKey,
            },
          },
        ),
      );
    } catch (error) {
      throw this.mapGeoapifyError(error);
    }

    const cafes = response.data.features.map((f) =>
      this.toCafe(
        f.properties,
        f.geometry.coordinates[1],
        f.geometry.coordinates[0],
      ),
    );

    this.cache.set(cacheKey, {
      data: cafes,
      expires: Date.now() + 5 * 60 * 1000,
    });
    return cafes;
  }

  async findById(id: string): Promise<Cafe> {
    const apiKey = this.getApiKey();

    let response: AxiosResponse<GeoapifyDetailsResponse>;
    try {
      response = await firstValueFrom(
        this.httpService.get<GeoapifyDetailsResponse>(
          'https://api.geoapify.com/v2/place-details',
          { timeout: 8000, params: { id, apiKey } },
        ),
      );
    } catch (error) {
      if ((error as AxiosError).response?.status === 400) {
        throw new NotFoundException(CAFE_NOT_FOUND);
      }
      throw this.mapGeoapifyError(error);
    }

    const details = response.data.features.find(
      (f) => f.properties.feature_type === 'details',
    );
    if (!details) {
      throw new NotFoundException(CAFE_NOT_FOUND);
    }

    const { properties } = details;
    return this.toCafe(properties, properties.lat, properties.lon);
  }

  private getApiKey(): string {
    const apiKey = this.configService.get<string>('GEOAPIFY_KEY');
    if (!apiKey) {
      this.logger.error('GEOAPIFY_KEY .env faylında təyin edilməyib');
      throw new ServiceUnavailableException(
        'Xəritə xidməti konfiqurasiya edilməyib. Backend administratoru ilə əlaqə saxlayın.',
      );
    }
    return apiKey;
  }

  private toCafe(properties: PlaceProperties, lat: number, lng: number): Cafe {
    return {
      id: properties.place_id,
      name: properties.name || 'Adsız kafe',
      lat,
      lng,
      address: properties.formatted,
      website: properties.website || null,
      phone: properties.contact?.phone || null,
      openingHours: properties.opening_hours || null,
    };
  }

  private mapGeoapifyError(error: unknown): HttpException {
    const axiosError = error as AxiosError;

    if (!axiosError.response) {
      this.logger.error(
        `Geoapify-a qoşulmaq mümkün olmadı: ${axiosError.message}`,
      );
      return new ServiceUnavailableException(
        'Kafələr xidmətinə qoşulmaq mümkün olmadı. Bir az sonra yenidən cəhd edin.',
      );
    }

    const status = axiosError.response.status;

    if (status === 401 || status === 403) {
      this.logger.error(
        `Geoapify API açarı etibarsızdır (status ${status}). GEOAPIFY_KEY-i yoxlayın.`,
      );
      return new ServiceUnavailableException(
        'Xəritə xidməti hazırda əlçatan deyil. Backend administratoru ilə əlaqə saxlayın.',
      );
    }

    if (status === 429) {
      this.logger.warn('Geoapify sorğu limiti aşılıb (429).');
      return new HttpException(
        'Hazırda çox sayda sorğu göndərilib. Bir neçə dəqiqədən sonra yenidən cəhd edin.',
        429,
      );
    }

    this.logger.error(
      `Geoapify gözlənilməz xəta qaytardı (status ${status}): ${JSON.stringify(
        axiosError.response.data,
      )}`,
    );
    return new ServiceUnavailableException(
      'Kafələr yüklənərkən gözlənilməz xəta baş verdi.',
    );
  }
}
