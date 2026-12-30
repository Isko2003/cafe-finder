import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CafeMap } from './cafe-map';

describe('CafeMap', () => {
  const remove = vi.fn();

  class FakeMap {
    addControl = vi.fn();
    on = vi.fn();
    remove = remove;
  }

  beforeEach(() => {
    vi.useFakeTimers();
    remove.mockReset();
    vi.stubGlobal('maplibregl', { Map: FakeMap, NavigationControl: class {} });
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
});
