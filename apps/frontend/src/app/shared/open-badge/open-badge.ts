import { Component, computed, input } from '@angular/core';
import { getOpenStatus } from '../../core/hours/opening-hours';

export function toBakuTime(now: Date): Date {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Baku',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    hourCycle: 'h23',
  }).formatToParts(now);
  const value = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value);

  return new Date(value('year'), value('month') - 1, value('day'), value('hour'), value('minute'));
}

@Component({
  selector: 'app-open-badge',
  template: `
    @if (status() === 'open') {
      <span class="font-body text-sm font-semibold text-copper-deep">İndi açıqdır</span>
    } @else if (status() === 'closed') {
      <span class="font-body text-sm font-semibold text-pomegranate">İndi bağlıdır</span>
    }
  `,
})
export class OpenBadge {
  openingHours = input<string | null>(null);

  protected readonly status = computed(() =>
    getOpenStatus(this.openingHours(), toBakuTime(new Date())),
  );
}
