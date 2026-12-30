import { TestBed } from '@angular/core/testing';
import { OpenBadge } from './open-badge';

describe('OpenBadge', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  function textAt(utc: string, hours: string | null): string {
    vi.setSystemTime(new Date(utc));
    const fixture = TestBed.createComponent(OpenBadge);
    fixture.componentRef.setInput('openingHours', hours);
    fixture.detectChanges();
    return fixture.nativeElement.textContent.trim();
  }

  it('uses Baku time to report an open cafe', () => {
    expect(textAt('2024-01-01T05:30:00Z', 'Mo 09:00-18:00')).toBe('İndi açıqdır');
  });

  it('reports a closed cafe', () => {
    expect(textAt('2024-01-01T15:00:00Z', 'Mo 09:00-18:00')).toBe('İndi bağlıdır');
  });

  it('shows nothing when the hours are unknown', () => {
    expect(textAt('2024-01-01T05:30:00Z', null)).toBe('');
  });
});
