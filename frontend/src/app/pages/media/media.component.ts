import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, QueryList, ViewChildren } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ApiService, MediaItem } from '../../services/api.service';
import { SiteContentService } from '../../services/site-content.service';
import { CmsLinkComponent } from '../../components/cms-link/cms-link.component';
import { DateDisplayPipe } from '../../pipes/date-display.pipe';
import { CmsBlocksComponent } from '../../components/cms-blocks/cms-blocks.component';

@Component({
  selector: 'app-media',
  standalone: true,
  imports: [CommonModule, RouterLink, CmsLinkComponent, DateDisplayPipe, CmsBlocksComponent],
  template: `
    <!-- Header -->
    <section class="bg-white dark:bg-gradient-to-b dark:from-brand-dark dark:via-brand-navy dark:to-brand-dark text-slate-900 dark:text-white py-16 lg:py-24 border-b border-slate-200 dark:border-slate-800">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="max-w-3xl space-y-4">
          <span class="text-xs font-bold uppercase tracking-widest text-brand-accent bg-amber-500/10 dark:bg-brand-accent/20 px-3 py-1 rounded-full border border-brand-accent/30">
            {{ c.hero?.eyebrow || 'Press, Broadcasts & Insights' }}
          </span>
          <h1 class="text-4xl sm:text-5xl font-extrabold tracking-tight font-cinzel text-slate-900 dark:text-white">
            {{ c.hero?.title || 'Media & Thought Leadership' }}
          </h1>
          <p class="text-lg text-slate-600 dark:text-slate-300 font-light leading-relaxed">
            {{ c.hero?.intro || 'Keynote recordings, TEDx speeches, podcast conversations, publications, and highlights from executive retreats led by Mukhlesur Rahman.' }}
          </p>
        </div>
      </div>
    </section>

    <!-- Media Grid -->
    <section class="py-20 bg-white dark:bg-brand-dark min-h-screen">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div *ngFor="let item of mediaItems" #mediaBlock [attr.data-media-id]="item.id"
               class="bg-white dark:bg-slate-900/90 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-executive flex flex-col justify-between hover:border-brand-accent transition duration-300 overflow-hidden">
            
            <div>
              <div *ngIf="youtubeEmbed(item) as embed" class="relative w-full aspect-video bg-slate-900">
                <iframe [src]="embed" [title]="item.title + ' video'"
                  class="absolute inset-0 w-full h-full border-0"
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerpolicy="strict-origin-when-cross-origin"
                  allowfullscreen></iframe>
              </div>
              <div class="p-8">
              <div class="flex items-center justify-between mb-4">
                <span class="text-xs font-bold px-3 py-1 rounded-full bg-brand-accent/15 dark:bg-slate-800 text-brand-accent border border-brand-accent/30">
                  {{ item.type }}
                </span>
                <span class="text-xs text-slate-400 font-medium">{{ item.date | dateDisplay }}</span>
              </div>

              <div class="text-xs font-semibold text-brand-blue dark:text-sky-400 mb-1 uppercase tracking-wider">{{ item.source }}</div>
              <h3 class="text-xl font-bold text-slate-900 dark:text-white font-cinzel mb-3">{{ item.title }}</h3>
              <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-6">{{ item.description }}</p>

              <img *ngIf="!youtubeEmbed(item) && cardImage(item)" [src]="cardImage(item)" [alt]="item.title" class="w-full h-44 object-cover rounded-2xl mb-4">
              <div *ngIf="!youtubeEmbed(item) && !cardImage(item)" class="bg-gradient-to-r from-slate-900 to-brand-navy rounded-2xl h-44 flex items-center justify-center text-white p-6 relative overflow-hidden group">
                <div class="text-center space-y-2 z-10">
                  <div class="w-12 h-12 rounded-full bg-brand-accent/20 border border-brand-accent text-brand-accent mx-auto flex items-center justify-center font-bold text-lg group-hover:scale-110 transition">
                    ▶
                  </div>
                  <span class="text-xs font-semibold block text-slate-300">{{ item.tag }} ({{ item.duration }})</span>
                </div>
              </div>
              </div>
            </div>

            <div class="px-8 pb-8 pt-6 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between mt-auto">
              <span class="text-xs text-slate-500 dark:text-slate-400 font-medium">{{ c.cardFoot || 'MMR Rise Official Media' }}</span>
              <app-cms-link [path]="item.url || c.invitePath || '/speaking'" [label]="c.inviteLabel || 'Invite For Interview / Event →'"
                className="text-xs font-bold text-brand-blue dark:text-brand-accent hover:underline"></app-cms-link>
            </div>

          </div>
        </div>

        <!-- Press Kit Download Banner -->
        <div class="mt-16 bg-slate-50 dark:bg-brand-navy rounded-3xl p-8 sm:p-12 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-sm dark:shadow-none">
          <div class="space-y-2 text-center sm:text-left">
            <h3 class="text-xl font-bold font-cinzel text-slate-900 dark:text-white">{{ c.press?.title || 'Journalist or Conference Organizer?' }}</h3>
            <p class="text-xs text-slate-600 dark:text-slate-300">{{ c.press?.text || 'Download Mukhlesur Rahman’s high-resolution media kit, official headshots, and speaker bio.' }}</p>
          </div>
          <app-cms-link [path]="c.press?.button?.path || '/contact'" [label]="c.press?.button?.label || 'Request Media Press Kit'"
            className="px-6 py-3 rounded-xl bg-brand-accent text-brand-dark font-bold text-xs uppercase tracking-wider hover:brightness-110 transition whitespace-nowrap shadow-md"></app-cms-link>
        </div>

      </div>
    </section>
    <app-cms-blocks [blocks]="c.extraBlocks"></app-cms-blocks>
  `
})
export class MediaComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChildren('mediaBlock') mediaBlocks?: QueryList<ElementRef<HTMLElement>>;
  mediaItems: MediaItem[] = [];
  c: any = {};
  private viewedIds = new Set<string>();
  private observer?: IntersectionObserver;
  private blocksSub?: { unsubscribe: () => void };
  private youtubeCache = new Map<string, SafeResourceUrl | null>();

  constructor(
    private api: ApiService,
    private site: SiteContentService,
    private sanitizer: DomSanitizer
  ) {}

  cardImage(item: MediaItem): string {
    if (item.useYoutubeThumbnail && item.youtubeThumbnail) return item.youtubeThumbnail;
    return item.image || '';
  }

  youtubeEmbed(item: MediaItem): SafeResourceUrl | null {
    if (!item?.showYoutube || !item.youtubeUrl) return null;
    const key = String(item.youtubeUrl).trim();
    if (this.youtubeCache.has(key)) return this.youtubeCache.get(key) || null;
    const id = this.extractYoutubeId(key);
    const safe = id
      ? this.sanitizer.bypassSecurityTrustResourceUrl(`https://www.youtube.com/embed/${id}`)
      : null;
    this.youtubeCache.set(key, safe);
    return safe;
  }

  private extractYoutubeId(url: string): string | null {
    try {
      const parsed = new URL(url);
      const host = parsed.hostname.replace(/^www\./, '');
      if (host === 'youtu.be') {
        const id = parsed.pathname.split('/').filter(Boolean)[0] || '';
        return /^[\w-]{11}$/.test(id) ? id : null;
      }
      if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com') {
        const fromQuery = parsed.searchParams.get('v');
        if (fromQuery && /^[\w-]{11}$/.test(fromQuery)) return fromQuery;
        const pathMatch = parsed.pathname.match(/\/(?:embed|shorts|live)\/([\w-]{11})/);
        if (pathMatch) return pathMatch[1];
      }
    } catch {
      return null;
    }
    return null;
  }

  ngOnInit(): void {
    this.site.page('media').subscribe((page) => {
      if (page) this.c = page;
    });
    this.api.getMedia().subscribe({
      next: (data) => {
        this.mediaItems = data;
        setTimeout(() => this.bindMediaViews(), 0);
      },
      error: (err) => console.error(err)
    });
  }

  ngAfterViewInit(): void {
    this.blocksSub = this.mediaBlocks?.changes.subscribe(() => this.bindMediaViews());
    this.bindMediaViews();
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
    this.blocksSub?.unsubscribe();
  }

  private bindMediaViews(): void {
    if (typeof IntersectionObserver === 'undefined') return;
    this.observer?.disconnect();
    this.observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.getAttribute('data-media-id');
        if (!id || this.viewedIds.has(id)) return;
        this.viewedIds.add(id);
        this.api.trackMediaView(id).subscribe();
        this.observer?.unobserve(entry.target);
      });
    }, { threshold: 0.35 });
    this.mediaBlocks?.forEach((block) => this.observer?.observe(block.nativeElement));
  }
}
