import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Cafe } from '../../../core/cafes/cafe.model';
import { CafesService } from '../../../core/cafes/cafes.service';
import { OpenBadge } from '../../../shared/open-badge/open-badge';
import { safeHttpUrl } from '../cafe-map/popup-content';

type PageStatus = 'loading' | 'ready' | 'notFound' | 'error';

@Component({
  selector: 'app-cafe-page',
  imports: [RouterLink, OpenBadge],
  templateUrl: './cafe-page.html',
})
export class CafePage implements OnInit {
  private readonly cafesService = inject(CafesService);
  private readonly title = inject(Title);
  private readonly destroyRef = inject(DestroyRef);
  private readonly id = inject(ActivatedRoute).snapshot.paramMap.get('id') ?? '';

  protected readonly status = signal<PageStatus>('loading');
  protected readonly cafe = signal<Cafe | null>(null);
  protected readonly shareMessage = signal('');
  protected readonly website = computed(() => safeHttpUrl(this.cafe()?.website ?? null));

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.status.set('loading');

    this.cafesService
      .findById(this.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (cafe) => {
          this.cafe.set(cafe);
          this.status.set('ready');
          this.title.setTitle(`${cafe.name} — CafeFinder`);
        },
        error: (error: HttpErrorResponse) => {
          const notFound = error.status === 400 || error.status === 404;
          this.status.set(notFound ? 'notFound' : 'error');
        },
      });
  }

  protected async share(): Promise<void> {
    const url = `${location.origin}/cafes/${encodeURIComponent(this.id)}`;
    this.shareMessage.set('');

    try {
      if (navigator.share) {
        await navigator.share({ title: this.cafe()?.name, url });
        return;
      }

      await navigator.clipboard.writeText(url);
      this.shareMessage.set('Link kopyalandı.');
    } catch (error) {
      if ((error as Error).name === 'AbortError') return;
      this.shareMessage.set('Linki kopyalamaq alınmadı. Ünvan sətrindən kopyala.');
    }
  }
}
