import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class MapLibreLoader {
  async load(): Promise<any> {
    const library: any = await import('maplibre-gl');
    return library.default ?? library;
  }
}
