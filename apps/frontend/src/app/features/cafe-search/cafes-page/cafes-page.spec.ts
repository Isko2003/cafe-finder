import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';
import { Cafe } from '../../../core/cafes/cafe.model';
import { CafesService } from '../../../core/cafes/cafes.service';
import { CafesPage } from './cafes-page';

describe('CafesPage', () => {
  let succeed: PositionCallback;
  let fail: PositionErrorCallback;
  let responses: Subject<Cafe[]>[];
  const findNearby = vi.fn();

  const position = { coords: { latitude: 40.5, longitude: 49.9 } } as GeolocationPosition;

  beforeEach(() => {
    vi.useFakeTimers();
    responses = [];
    findNearby.mockReset();
    findNearby.mockImplementation(() => {
      const response = new Subject<Cafe[]>();
      responses.push(response);
      return response;
    });

    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: {
        getCurrentPosition: (success: PositionCallback, error: PositionErrorCallback) => {
          succeed = success;
          fail = error;
        },
      },
    });

    TestBed.configureTestingModule({
      imports: [CafesPage],
      providers: [{ provide: CafesService, useValue: { findNearby } }],
    }).overrideComponent(CafesPage, {
      set: { imports: [], schemas: [NO_ERRORS_SCHEMA] },
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    Reflect.deleteProperty(navigator, 'geolocation');
  });

  function render(): ComponentFixture<CafesPage> {
    const fixture = TestBed.createComponent(CafesPage);
    fixture.detectChanges();
    return fixture;
  }

  it('shows loading while waiting for the location', () => {
    const fixture = render();

    expect(fixture.nativeElement.textContent).toContain('Kafələr axtarılır');
    expect(findNearby).not.toHaveBeenCalled();
  });

  it('searches around the located position', () => {
    render();
    succeed(position);

    expect(findNearby).toHaveBeenCalledWith(40.5, 49.9, 1500);
  });

  it('falls back when the location prompt is ignored', () => {
    render();
    vi.advanceTimersByTime(10_000);

    expect(findNearby).toHaveBeenCalledWith(40.4093, 49.8671, 1500);
  });

  it('does not search twice when an error arrives after the timeout', () => {
    render();
    vi.advanceTimersByTime(10_000);
    fail({ message: 'denied' } as GeolocationPositionError);

    expect(findNearby).toHaveBeenCalledTimes(1);
  });

  it('cancels the previous search when a new one starts', () => {
    render();
    vi.advanceTimersByTime(10_000);
    succeed(position);

    expect(responses[0].observed).toBe(false);
    expect(responses[1].observed).toBe(true);
  });
});
