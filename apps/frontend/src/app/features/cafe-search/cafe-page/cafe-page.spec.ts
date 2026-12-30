import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { of, throwError } from 'rxjs';
import { CafesService } from '../../../core/cafes/cafes.service';
import { CafePage } from './cafe-page';

describe('CafePage', () => {
  const findById = vi.fn();
  const writeText = vi.fn();

  const cafe = {
    id: 'abc',
    name: 'Test Cafe',
    lat: 40.4,
    lng: 49.8,
    address: 'Baku',
    phone: null,
    website: 'https://example.com',
    openingHours: null,
  };

  beforeEach(() => {
    findById.mockReset();
    findById.mockReturnValue(of(cafe));
    writeText.mockReset();
    writeText.mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });

    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'cafes/:id', component: CafePage }]),
        { provide: CafesService, useValue: { findById } },
      ],
    });
  });

  afterEach(() => {
    Reflect.deleteProperty(navigator, 'clipboard');
  });

  async function open() {
    const harness = await RouterTestingHarness.create('/cafes/abc');
    harness.detectChanges();
    return { harness, element: harness.routeNativeElement as HTMLElement };
  }

  it('loads the cafe from the route id', async () => {
    const { element } = await open();

    expect(findById).toHaveBeenCalledWith('abc');
    expect(element.textContent).toContain('Test Cafe');
    expect(element.querySelector('a[target="_blank"]')?.getAttribute('href')).toBe(
      'https://example.com/',
    );
  });

  it('does not link an unsafe website', async () => {
    findById.mockReturnValue(of({ ...cafe, website: 'javascript:alert(1)' }));

    const { element } = await open();

    expect(element.querySelector('a[target="_blank"]')).toBeNull();
  });

  it('shows a not found message', async () => {
    findById.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 404 })));

    const { element } = await open();

    expect(element.textContent).toContain('Kafe tapılmadı');
  });

  it('can retry after a server error', async () => {
    findById.mockReturnValueOnce(throwError(() => new HttpErrorResponse({ status: 503 })));
    const { harness, element } = await open();

    element.querySelector('button')?.click();
    harness.detectChanges();

    expect(element.textContent).toContain('Test Cafe');
  });

  it('copies the cafe link when sharing', async () => {
    const { harness, element } = await open();

    element.querySelector('button')?.click();

    await vi.waitFor(() => {
      harness.detectChanges();
      expect(element.textContent).toContain('Link kopyalandı');
    });
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining('/cafes/abc'));
  });

  it('explains when the link cannot be copied', async () => {
    writeText.mockRejectedValue(new Error('denied'));
    const { harness, element } = await open();

    element.querySelector('button')?.click();

    await vi.waitFor(() => {
      harness.detectChanges();
      expect(element.textContent).toContain('Linki kopyalamaq alınmadı');
    });
  });
});
