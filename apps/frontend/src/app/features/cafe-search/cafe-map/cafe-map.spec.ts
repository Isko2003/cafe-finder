import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CafeMap } from './cafe-map';

describe('CafeMap', () => {
  const remove = vi.fn();
  let handlers: Record<string, () => void>;
  let markers: FakeMarker[];

  class FakeMap {
    addControl = vi.fn();
    on = (event: string, handler: () => void) => {
      handlers[event] = handler;
    };
    remove = remove;
    setCenter = vi.fn();
    setZoom = vi.fn();
    flyTo = vi.fn();
  }

  class FakeMarker {
    readonly element = document.createElement('div');
    hasPopup = false;

    constructor() {
      markers.push(this);
    }

    setLngLat() {
      return this;
    }

    setPopup() {
      this.hasPopup = true;
      return this;
    }

    addTo() {
      return this;
    }

    getElement() {
      return this.element;
    }

    getPopup() {
      return undefined;
    }

    togglePopup() {}

    remove() {}
  }

  class FakePopup {
    setDOMContent() {
      return this;
    }
  }

  const cafe = {
    id: 'abc',
    name: 'Test',
    lat: 40.4,
    lng: 49.8,
    address: 'Baku',
    phone: null,
    website: null,
    openingHours: null,
  };

  beforeEach(() => {
    vi.useFakeTimers();
    remove.mockReset();
    handlers = {};
    markers = [];
    vi.stubGlobal('maplibregl', {
      Map: FakeMap,
      Marker: FakeMarker,
      Popup: FakePopup,
      NavigationControl: class {},
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  function render(): ComponentFixture<CafeMap> {
    const fixture = TestBed.createComponent(CafeMap);
    fixture.componentRef.setInput('center', [49.8, 40.4]);
    fixture.detectChanges();
    fixture.detectChanges();
    return fixture;
  }

  function renderLoadedWithCafe(): { selected: string[]; marker: HTMLElement } {
    const fixture = render();
    const selected: string[] = [];
    fixture.componentInstance.cafeSelected.subscribe((id) => selected.push(id));
    fixture.componentRef.setInput('cafes', [cafe]);
    handlers['load']();
    fixture.detectChanges();

    const marker = markers.filter((entry) => entry.hasPopup).at(-1)!;
    return { selected, marker: marker.element };
  }

  it('removes the map when destroyed', () => {
    render().destroy();

    expect(remove).toHaveBeenCalledTimes(1);
  });

  it('shows a message when the map library is missing', () => {
    vi.stubGlobal('maplibregl', undefined);

    expect(render().nativeElement.textContent).toContain('Xəritə yüklənmədi');
  });

  it('shows a message when the map does not load in time', () => {
    const fixture = render();
    expect(fixture.nativeElement.textContent).not.toContain('Xəritə yüklənmədi');

    vi.advanceTimersByTime(15_000);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Xəritə yüklənmədi');
  });

  it('reports the cafe when its marker is clicked', () => {
    const { selected, marker } = renderLoadedWithCafe();

    marker.click();

    expect(selected).toEqual(['abc']);
  });

  it('reports the cafe when Enter is pressed on its marker', () => {
    const { selected, marker } = renderLoadedWithCafe();

    marker.dispatchEvent(new KeyboardEvent('keypress', { key: 'Enter' }));

    expect(selected).toEqual(['abc']);
  });
});
