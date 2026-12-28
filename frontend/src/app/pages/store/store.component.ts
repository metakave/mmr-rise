import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, QueryList, ViewChildren } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { Router, RouterLink } from '@angular/router';
import { ApiService, VirtualProduct } from '../../services/api.service';
import { CartService } from '../../services/cart.service';
import { SeoService } from '../../services/seo.service';
import { SiteContentService } from '../../services/site-content.service';
import { CmsLinkComponent } from '../../components/cms-link/cms-link.component';
import { CmsBlocksComponent } from '../../components/cms-blocks/cms-blocks.component';

@Component({
  selector: 'app-store',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, CmsLinkComponent, CmsBlocksComponent],
  template: `
    <!-- Header -->
    <section class="bg-white dark:bg-gradient-to-b dark:from-brand-dark dark:via-brand-navy dark:to-brand-dark text-slate-900 dark:text-white py-16 lg:py-20 border-b border-slate-200 dark:border-slate-800 transition-colors duration-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div class="max-w-3xl space-y-4">
            <span class="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-brand-accent bg-brand-accent/15 dark:bg-brand-accent/20 px-3 py-1 rounded-full border border-brand-accent/30">
              {{ c.hero?.eyebrow || 'Virtual Coaching Store • SSLCommerz Enabled' }}
            </span>
            <h1 class="text-4xl sm:text-5xl font-extrabold tracking-tight font-cinzel text-slate-900 dark:text-white">
              {{ c.hero?.title || 'Executive Coaching Sessions' }}
            </h1>
            <p class="text-lg text-slate-600 dark:text-slate-300 font-light leading-relaxed">
              {{ c.hero?.intro || 'Purchase 1-on-1 virtual executive coaching sessions with Mukhlesur Rahman. Add to cart and complete your checkout securely via SSLCommerz.' }}
            </p>
          </div>

          <a [routerLink]="c.cartPath || '/checkout'"
             class="inline-flex items-center gap-3 px-6 py-3.5 rounded-2xl bg-slate-900 dark:bg-slate-800 text-white border border-slate-700 hover:border-brand-accent transition shadow-lg self-start lg:self-auto">
            <svg class="w-5 h-5 text-brand-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"/>
            </svg>
            <span class="text-sm font-bold">{{ c.cartLabel || 'Cart' }} ({{ cartService.getTotalCount() }})</span>
            <span *ngIf="cartService.getTotalCount() > 0" class="text-xs font-extrabold text-brand-accent">
              BDT {{ cartService.getSubtotal() | number }}
            </span>
          </a>
        </div>
      </div>
    </section>

    <!-- Main Virtual Product Showcase -->
    <section class="py-16 bg-slate-50 dark:bg-brand-dark min-h-[70vh] transition-colors duration-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <!-- Toast Notification -->
        <div *ngIf="addedToast"
             class="mb-8 p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-700/60 flex flex-wrap items-center justify-between gap-4 shadow-sm">
          <div class="flex items-center gap-3 text-emerald-900 dark:text-emerald-200 text-sm font-medium">
            <span class="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold">&#10003;</span>
            <span><strong>{{ addedToast }}</strong> has been added to your cart.</span>
          </div>
          <app-cms-link [path]="c.checkoutPath || '/checkout'" [label]="c.checkoutLabel || 'Proceed to Checkout →'"
             className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold uppercase tracking-wider transition"></app-cms-link>
        </div>

        <div class="grid grid-cols-1 gap-10">
          <div *ngFor="let product of products" #productBlock [attr.data-product-id]="product.id"
               class="bg-white dark:bg-slate-900/90 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-executive overflow-hidden">
            <div *ngIf="youtubeEmbed(product) as embed" class="relative w-full aspect-video bg-slate-900">
              <iframe [src]="embed" [title]="product.title + ' video'"
                class="absolute inset-0 w-full h-full border-0"
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerpolicy="strict-origin-when-cross-origin"
                allowfullscreen></iframe>
            </div>
            <div class="grid grid-cols-1 lg:grid-cols-12">
              <!-- Left Column: Product Details -->
              <div class="lg:col-span-8 p-8 sm:p-10 space-y-6">
                <div class="flex flex-wrap items-center gap-2.5">
                  <span class="text-xs font-bold px-3 py-1 rounded-full bg-brand-accent/15 text-brand-dark dark:text-brand-accent border border-brand-accent/30">
                    {{ product.type }}
                  </span>
                  <span class="text-xs font-semibold px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-900/30 text-brand-blue border border-blue-200 dark:border-blue-700/50">
                    {{ product.deliveryMode }}
                  </span>
                  <span class="text-xs font-semibold px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                    {{ product.duration }}
                  </span>
                </div>

                <div>
                  <h2 class="text-3xl font-extrabold font-cinzel text-slate-900 dark:text-white mb-2">
                    {{ product.title }}
                  </h2>
                  <p class="text-sm font-medium text-brand-accent">{{ product.subtitle }}</p>
                </div>

                <p class="text-slate-600 dark:text-slate-300 leading-relaxed text-sm sm:text-base">
                  {{ product.description }}
                </p>

                <div class="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-700/60">
                  <h3 class="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 mb-3">
                    What Is Included in This Virtual Session
                  </h3>
                  <ul class="space-y-2.5">
                    <li *ngFor="let item of product.deliverables"
                        class="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300">
                      <span class="text-brand-accent font-bold mt-0.5">&#10003;</span>
                      <span>{{ item }}</span>
                    </li>
                  </ul>
                </div>
              </div>

              <!-- Right Column: Pricing & Add to Cart -->
              <div class="lg:col-span-4 bg-slate-100/80 dark:bg-slate-800/40 p-8 sm:p-10 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 flex flex-col justify-between space-y-6">
                <div class="space-y-4">
                  <div class="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                    Session Investment
                  </div>
                  <div class="flex items-baseline gap-2">
                    <span class="text-4xl font-extrabold text-slate-900 dark:text-white font-cinzel">
                      {{ product.currency }} {{ product.price | number }}
                    </span>
                    <span class="text-xs font-semibold text-slate-500 dark:text-slate-400">Taka / session</span>
                  </div>
                  <p class="text-xs text-slate-500 dark:text-slate-400">
                    Instant digital order confirmation. No physical shipping required.
                  </p>

                  <!-- Quantity Selector -->
                  <div class="pt-2">
                    <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-2">
                      Number of Sessions
                    </label>
                    <div class="inline-flex items-center rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden">
                      <button type="button" (click)="decrementQty(product.id)"
                              class="px-4 py-2.5 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold">
                        &minus;
                      </button>
                      <span class="px-5 py-2.5 text-sm font-bold text-slate-900 dark:text-white">
                        {{ getQty(product.id) }}
                      </span>
                      <button type="button" (click)="incrementQty(product.id)"
                              class="px-4 py-2.5 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold">
                        +
                      </button>
                    </div>
                  </div>
                </div>

                <div class="space-y-3 pt-4">
                  <button type="button" (click)="addToCart(product)"
                          class="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-brand-accent to-brand-accentLight text-brand-dark font-extrabold text-sm uppercase tracking-wider shadow-gold-glow hover:brightness-110 transition active:scale-[0.99] cursor-pointer">
                    Add to Cart &mdash; BDT {{ (product.price * getQty(product.id)) | number }}
                  </button>

                  <button type="button" (click)="buyNow(product)"
                          class="w-full py-3.5 px-6 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-sm uppercase tracking-wider hover:opacity-90 transition cursor-pointer">
                    Buy Now &amp; Checkout
                  </button>

                  <div class="pt-2 text-center text-[11px] text-slate-500 dark:text-slate-400">
                    Secured by <strong class="text-slate-700 dark:text-slate-200">SSLCommerz</strong> (Sandbox Mode) &bull; Cards, bKash, Nagad &amp; Rocket
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
    <app-cms-blocks [blocks]="c.extraBlocks"></app-cms-blocks>
  `
})
export class StoreComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChildren('productBlock') productBlocks?: QueryList<ElementRef<HTMLElement>>;
  products: VirtualProduct[] = [];
  c: any = {};
  quantities: Record<string, number> = {};
  addedToast = '';
  private viewedIds = new Set<string>();
  private observer?: IntersectionObserver;
  private blocksSub?: { unsubscribe: () => void };
  private youtubeCache = new Map<string, SafeResourceUrl | null>();

  constructor(
    private apiService: ApiService,
    public cartService: CartService,
    private router: Router,
    private seo: SeoService,
    private site: SiteContentService,
    private sanitizer: DomSanitizer
  ) {}

  youtubeEmbed(product: VirtualProduct): SafeResourceUrl | null {
    if (!product?.showYoutube || !product.youtubeUrl) return null;
    const key = String(product.youtubeUrl).trim();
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
    this.site.page('coaching-sessions').subscribe((page) => {
      if (page) this.c = page;
    });
    this.apiService.getProducts().subscribe(items => {
      this.products = items;
      for (const item of items) {
        if (!this.quantities[item.id]) {
          this.quantities[item.id] = 1;
        }
      }
      setTimeout(() => this.bindProductViews(), 0);
      if (items.length > 0) {
        const p = items[0];
        this.seo.updateMeta({
          title: `${p.title} (BDT ${p.price.toLocaleString()}) | MMR Rise Coaching Store`,
          description: p.description,
          url: 'https://mmrrise.com/coaching-sessions',
          jsonLd: {
            '@context': 'https://schema.org',
            '@type': 'Product',
            name: p.title,
            description: p.description,
            category: p.category,
            brand: { '@type': 'Brand', name: 'MMR Rise' },
            offers: {
              '@type': 'Offer',
              priceCurrency: p.currency,
              price: String(p.price),
              availability: 'https://schema.org/InStock',
              url: 'https://mmrrise.com/coaching-sessions'
            }
          }
        });
      }
    });
  }

  ngAfterViewInit(): void {
    this.blocksSub = this.productBlocks?.changes.subscribe(() => this.bindProductViews());
    this.bindProductViews();
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
    this.blocksSub?.unsubscribe();
  }

  private bindProductViews(): void {
    if (typeof IntersectionObserver === 'undefined') return;
    this.observer?.disconnect();
    this.observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.getAttribute('data-product-id');
        if (!id || this.viewedIds.has(id)) return;
        this.viewedIds.add(id);
        this.apiService.trackProductView(id).subscribe();
        this.observer?.unobserve(entry.target);
      });
    }, { threshold: 0.35 });
    this.productBlocks?.forEach((block) => this.observer?.observe(block.nativeElement));
  }

  getQty(id: string): number {
    return this.quantities[id] || 1;
  }

  incrementQty(id: string): void {
    this.quantities[id] = Math.min(20, this.getQty(id) + 1);
  }

  decrementQty(id: string): void {
    this.quantities[id] = Math.max(1, this.getQty(id) - 1);
  }

  addToCart(product: VirtualProduct): void {
    const qty = this.getQty(product.id);
    this.cartService.addItem(product, qty);
    this.addedToast = `${product.title} (x${qty})`;
  }

  buyNow(product: VirtualProduct): void {
    const qty = this.getQty(product.id);
    this.cartService.addItem(product, qty);
    this.router.navigate(['/checkout']);
  }
}
