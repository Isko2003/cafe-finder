import {
  AfterViewInit,
  Component,
  effect,
  ElementRef,
  inject,
  input,
  OnDestroy,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { Cafe } from '../../../core/cafes/cafe.model';
import { MapLibreLoader } from './map-loader';
import { buildPopupContent } from './popup-content';

const MAP_LOAD_TIMEOUT_MS = 15_000;

@Component({
  selector: 'app-cafe-map',
  styleUrl: './cafe-map.css',
  templateUrl: './cafe-map.html',
})
export class CafeMap implements AfterViewInit, OnDestroy {
  mapContainer = viewChild.required<ElementRef>('mapContainer');

  center = input.required<[number, number]>();

  cafes = input<Cafe[]>([]);

  focusCafeId = input<string | null>(null);

  cafeSelected = output<string>();

  protected readonly loadFailed = signal(false);

  private readonly loader = inject(MapLibreLoader);
  private maplibre: any;
  private map: any;
  private userMarker: any;
  private cafeMarkers: Array<{ cafe: Cafe; marker: any }> = [];
  private loadTimer?: ReturnType<typeof setTimeout>;
  private destroyed = false;
  private readonly mapReady = signal(false);

  constructor() {
    effect(() => {
      const [lng, lat] = this.center();
      if (!this.mapReady()) return;

      this.map.setCenter([lng, lat]);
      this.map.setZoom(14);

      this.userMarker?.remove();
      this.userMarker = new this.maplibre.Marker({ color: '#c17817' })
        .setLngLat([lng, lat])
        .addTo(this.map);
    });

    effect(() => {
      const cafes = this.cafes();
      if (!this.mapReady()) return;
      this.renderCafeMarkers(cafes);
    });

    effect(() => {
      const id = this.focusCafeId();
      if (!this.mapReady() || !id) return;

      const found = this.cafeMarkers.find((entry) => entry.cafe.id === id);
      if (!found) return;

      this.map.flyTo({ center: [found.cafe.lng, found.cafe.lat], zoom: 15.5, speed: 1.1 });

      for (const entry of this.cafeMarkers) {
        const popup = entry.marker.getPopup();
        if (entry !== found && popup?.isOpen()) entry.marker.togglePopup();
      }
      if (!found.marker.getPopup()?.isOpen()) found.marker.togglePopup();
    });
  }

  ngAfterViewInit(): void {
    void this.initMap();
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    clearTimeout(this.loadTimer);
    this.map?.remove();
  }

  private async initMap(): Promise<void> {
    this.loadTimer = setTimeout(() => this.loadFailed.set(true), MAP_LOAD_TIMEOUT_MS);

    try {
      this.maplibre = await this.loader.load();
      if (this.destroyed) return;

      const [lng, lat] = this.center();
      this.map = new this.maplibre.Map({
        container: this.mapContainer().nativeElement,
        style: 'https://tiles.openfreemap.org/styles/liberty',
        center: [lng, lat],
        zoom: 12,
      });
    } catch (error) {
      console.error('MAP ERROR:', error);
      clearTimeout(this.loadTimer);
      this.loadFailed.set(true);
      return;
    }

    this.map.addControl(new this.maplibre.NavigationControl({ showCompass: false }), 'top-right');

    this.map.on('load', () => {
      clearTimeout(this.loadTimer);
      this.loadFailed.set(false);

      const [currentLng, currentLat] = this.center();
      this.userMarker = new this.maplibre.Marker({ color: '#c17817' })
        .setLngLat([currentLng, currentLat])
        .addTo(this.map);
      this.renderCafeMarkers(this.cafes());
      this.mapReady.set(true);
    });

    this.map.on('error', (e: any) => console.error('MAP ERROR:', e));
  }

  private renderCafeMarkers(cafes: Cafe[]): void {
    this.cafeMarkers.forEach((entry) => entry.marker.remove());
    this.cafeMarkers = [];

    for (const cafe of cafes) {
      const popup = new this.maplibre.Popup({ offset: 20 }).setDOMContent(buildPopupContent(cafe));

      const marker = new this.maplibre.Marker({ color: '#8a2e3b' })
        .setLngLat([cafe.lng, cafe.lat])
        .setPopup(popup)
        .addTo(this.map);

      const element: HTMLElement = marker.getElement();
      element.addEventListener('click', () => this.cafeSelected.emit(cafe.id));
      element.addEventListener('keypress', (event) => {
        if (event.key === 'Enter' || event.key === ' ') this.cafeSelected.emit(cafe.id);
      });

      this.cafeMarkers.push({ cafe, marker });
    }
  }
}
