import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, QueryList, ViewChildren } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { ApiService, ServiceItem } from '../../services/api.service';
import { SiteContentService } from '../../services/site-content.service';
import { CmsLinkComponent } from '../../components/cms-link/cms-link.component';
import { CmsBlocksComponent } from '../../components/cms-blocks/cms-blocks.component';

@Component({
  selector: 'app-services',
  standalone: true,
  imports: [CommonModule, RouterLink, CmsLinkComponent, CmsBlocksComponent],
  template: `
    <!-- Header Hero -->
    <section class="bg-white dark:bg-gradient-to-b dark:from-brand-dark dark:via-brand-navy dark:to-brand-dark text-slate-900 dark:text-white py-16 lg:py-24 border-b border-slate-200 dark:border-slate-800 transition-colors duration-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="max-w-3xl space-y-4">
          <span class="text-xs font-bold uppercase tracking-widest text-brand-accent bg-brand-accent/15 dark:bg-brand-accent/20 px-3 py-1 rounded-full border border-brand-accent/30 inline-block">
            {{ c.hero?.eyebrow || 'MMR Rise • Service Catalog' }}
          </span>
          <h1 class="text-4xl sm:text-5xl font-extrabold tracking-tight font-cinzel text-slate-900 dark:text-white">
            {{ c.hero?.title || 'Coaching, Training, Advisory & TechRise' }}
          </h1>
          <p class="text-xl text-brand-accent font-medium italic">
            “{{ c.hero?.quote || 'Rise as a leader. Rise as an organization.' }}”
          </p>
          <p class="text-base sm:text-lg text-slate-600 dark:text-slate-300 font-light leading-relaxed">
            {{ c.hero?.intro || 'MMR Rise partners with CXOs, rising managers, and HR leaders to build leadership that performs and earns trust.' }}
          </p>

          <!-- Quick Jump Navigation Pills -->
          <div class="pt-4 flex flex-wrap gap-2 text-xs">
            <app-cms-link *ngFor="let jump of c.jumps || defaultJumps" [path]="jump.path" [label]="jump.label"
              className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-brand-accent hover:text-brand-dark font-semibold text-slate-700 dark:text-slate-300 transition border border-slate-200 dark:border-slate-700"></app-cms-link>
          </div>
        </div>
      </div>
    </section>

    <!-- Services Deep-Dive Section -->
    <section class="py-20 bg-white dark:bg-brand-dark transition-colors duration-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        
        <div *ngFor="let s of services; let idx = index" [id]="s.id" #serviceBlock [attr.data-service-id]="s.id"
             class="bg-white dark:bg-slate-900/90 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-executive overflow-hidden transition-all hover:border-brand-accent/60 scroll-mt-28">
          <div *ngIf="youtubeEmbed(s) as embed" class="relative w-full aspect-video bg-slate-900">
            <iframe [src]="embed" [title]="s.title + ' video'"
              class="absolute inset-0 w-full h-full border-0"
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerpolicy="strict-origin-when-cross-origin"
              allowfullscreen></iframe>
          </div>
          <img *ngIf="!youtubeEmbed(s) && s.heroImage" [src]="s.heroImage" [alt]="s.title" class="w-full h-48 sm:h-64 object-cover">
          <div class="p-8 sm:p-12">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            <!-- Left Info Column -->
            <div class="lg:col-span-7 space-y-5">
              <div class="flex items-center gap-3">
                <span class="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-md bg-amber-50 dark:bg-amber-900/30 text-amber-800 dark:text-amber-400 border border-amber-200 dark:border-amber-700/50">
                  {{ s.badge }}
                </span>
                <span class="text-xs font-medium text-slate-400">Service Line 0{{ idx + 1 }}</span>
              </div>

              <div>
                <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-cinzel">
                  {{ s.title }}
                </h2>
                <p class="text-sm font-semibold text-brand-blue dark:text-brand-accent mt-1">
                  {{ s.subtitle }}
                </p>
              </div>

              <p class="text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
                {{ s.description }}
              </p>

              <!-- Deliverables Breakdown -->
              <div class="pt-4 border-t border-slate-100 dark:border-slate-800">
                <h4 class="text-xs uppercase font-bold tracking-wider text-slate-900 dark:text-white mb-3">Core Scope & Key Programs:</h4>
                <div class="space-y-2.5">
                  <div *ngFor="let item of s.deliverables" class="flex items-start gap-3 text-xs sm:text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700/60 leading-relaxed">
                    <span class="text-brand-accent font-black text-sm mt-0.5">✔</span>
                    <span>{{ item }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Right Engagement Details Card -->
            <div class="lg:col-span-5 bg-slate-50 dark:bg-gradient-to-b dark:from-brand-navy dark:to-brand-dark text-slate-900 dark:text-white rounded-2xl p-6 sm:p-8 space-y-5 shadow-xl border border-slate-200 dark:border-slate-700">
              <h4 class="text-xs uppercase tracking-widest font-bold text-brand-accent">Engagement Specifications</h4>
              
              <div class="space-y-4 text-xs">
                <div>
                  <span class="text-slate-500 dark:text-slate-400 block mb-1">Engagement Duration:</span>
                  <span class="text-slate-900 dark:text-white font-semibold text-sm">{{ s.duration }}</span>
                </div>
                <div class="border-t border-slate-200 dark:border-slate-800 pt-3">
                  <span class="text-slate-500 dark:text-slate-400 block mb-1">Target Stakeholders:</span>
                  <span class="text-slate-900 dark:text-white font-semibold">{{ s.targetAudience }}</span>
                </div>
                <div class="border-t border-slate-200 dark:border-slate-800 pt-3">
                  <span class="text-slate-500 dark:text-slate-400 block mb-1">Delivery Modality:</span>
                  <span class="text-brand-accent font-semibold">{{ s.deliverableFormat }}</span>
                </div>
                <div class="border-t border-slate-200 dark:border-slate-800 pt-3">
                  <span class="text-slate-500 dark:text-slate-400 block mb-1">Ethics & Standards:</span>
                  <span class="text-slate-900 dark:text-white font-semibold">{{ c.ethicsValue || 'ICF Code of Ethics & Strict Confidentiality' }}</span>
                </div>
              </div>

              <div class="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col gap-3">
                <app-cms-link [path]="bookPath(s)" [label]="c.bookButton?.label || 'Book Initial Discovery Call'"
                   className="w-full block text-center py-3.5 rounded-xl bg-gradient-to-r from-brand-accent to-brand-accentLight text-brand-dark font-bold text-xs uppercase tracking-wider hover:brightness-110 shadow-gold-glow transition"></app-cms-link>
                <app-cms-link [path]="c.proposalButton?.path || '/contact'" [label]="c.proposalButton?.label || 'Request Custom Proposal / In-House Cohort'"
                   className="w-full block text-center py-2.5 rounded-xl bg-brand-blue hover:bg-brand-blueLight text-white font-semibold text-xs transition shadow-blue-glow mt-3"></app-cms-link>
              </div>
            </div>

          </div>
          </div>

        </div>

      </div>
    </section>

    <!-- SECTION: HOW WE WORK (4-Step Engagement Architecture) -->
    <section id="how-we-work" class="py-20 bg-slate-50 dark:bg-slate-900/50 border-t border-b border-slate-200 dark:border-slate-800 transition-colors duration-200 scroll-mt-20">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center max-w-3xl mx-auto mb-16 space-y-3">
          <span class="text-xs font-bold uppercase tracking-widest text-brand-accent bg-brand-accent/15 dark:bg-brand-accent/20 px-3 py-1 rounded-full border border-brand-accent/30 inline-block">
            {{ c.howWeWork?.eyebrow || 'Engagement Methodology' }}
          </span>
          <h2 class="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white font-cinzel">
            {{ c.howWeWork?.title || 'How We Work' }}
          </h2>
          <p class="text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
            {{ c.howWeWork?.intro || 'A disciplined, four-stage engagement lifecycle ensuring strategic alignment, measurable outcomes, and lasting transformation.' }}
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div *ngFor="let step of c.howWeWork?.steps || defaultSteps" class="bg-white dark:bg-brand-navy p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm relative group hover:border-brand-accent transition">
            <div class="text-4xl font-extrabold font-cinzel text-brand-accent mb-3">{{ step.number }}</div>
            <h3 class="text-lg font-bold text-slate-900 dark:text-white mb-2">{{ step.title }}</h3>
            <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{{ step.text }}</p>
          </div>
        </div>

        <!-- ICF Ethics Note -->
        <div class="mt-12 bg-white dark:bg-brand-navy border border-brand-accent/40 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6 shadow-sm">
          <div class="w-14 h-14 rounded-2xl bg-brand-accent/20 text-brand-accent flex items-center justify-center font-bold text-xl flex-shrink-0">
            {{ c.ethicsNote?.badge || 'ICF' }}
          </div>
          <div class="space-y-1 text-center sm:text-left flex-1">
            <h4 class="text-sm font-bold text-slate-900 dark:text-white">{{ c.ethicsNote?.title || 'Strict Adherence to ICF Code of Ethics & Confidentiality' }}</h4>
            <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {{ c.ethicsNote?.text || 'All coaching engagements respect total confidentiality. Sponsors receive milestone updates only — never the content of private conversations.' }}
            </p>
          </div>
        </div>

      </div>
    </section>

    <!-- FAQ Anchor Banner -->
    <section class="py-14 bg-white dark:bg-brand-dark border-t border-slate-200 dark:border-slate-800 transition-colors duration-200">
      <div class="max-w-4xl mx-auto px-4 text-center space-y-4">
        <h3 class="text-2xl font-bold text-slate-900 dark:text-white font-cinzel">{{ c.faqBanner?.title || 'Have Questions on Working with MMR Rise?' }}</h3>
        <p class="text-sm text-slate-600 dark:text-slate-400">
          {{ c.faqBanner?.text || 'Explore our dedicated FAQ page covering retainers, coaching, training, and delivery formats.' }}
        </p>
        <div class="pt-2">
          <app-cms-link [path]="c.faqBanner?.button?.path || '/faq'" [label]="c.faqBanner?.button?.label || 'Read Comprehensive FAQ →'"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand-navy dark:bg-brand-accent text-white dark:text-brand-dark text-xs font-bold uppercase tracking-wider hover:opacity-90 transition shadow"></app-cms-link>
        </div>
      </div>
    </section>
    <app-cms-blocks [blocks]="c.extraBlocks"></app-cms-blocks>
  `
})
export class ServicesComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChildren('serviceBlock') serviceBlocks?: QueryList<ElementRef<HTMLElement>>;
  services: ServiceItem[] = [];
  c: any = {};
  private viewedIds = new Set<string>();
  private observer?: IntersectionObserver;
  private blocksSub?: { unsubscribe: () => void };
  private youtubeCache = new Map<string, SafeResourceUrl | null>();
  defaultJumps = [
    { label: '1. Coaching (CXOs, Rising Leaders, HR)', path: '/services#coaching-cxos' },
    { label: '2. Corporate Training', path: '/services#corporate-training' },
    { label: '24-Program Training Portfolio →', path: '/training-portfolio' },
    { label: '3. Consulting & Advisory', path: '/services#consulting-advisory' },
    { label: '4. Working with Boards', path: '/services#working-with-boards' },
    { label: '5. TechRise (Market Access) →', path: '/techrise' }
  ];
  defaultSteps = [
    { number: '01', title: 'Discovery', text: 'In-depth discovery conversation to understand the leader, the leadership team, strategic challenges, and the broader business context.' },
    { number: '02', title: 'Design', text: 'Co-crafting a clear engagement scope, explicit milestone definitions, success metrics, and structured scheduling.' },
    { number: '03', title: 'Delivery', text: 'Execution of the coaching, corporate training cohort, or advisory roadmap with discipline and accountability.' },
    { number: '04', title: 'Review', text: 'Structured progress review with the participant and executive sponsor, then the next steps.' }
  ];

  constructor(
    private api: ApiService,
    private route: ActivatedRoute,
    private site: SiteContentService,
    private sanitizer: DomSanitizer
  ) {}

  bookPath(service: ServiceItem) {
    const base = this.c.bookButton?.path || '/booking';
    if (/^(https?:|mailto:|tel:)/i.test(base)) return base;
    const engagementType = encodeURIComponent(service.engagementType || 'Coaching');
    const extra = `service=${encodeURIComponent(service.id)}&title=${encodeURIComponent(service.title)}&engagementType=${engagementType}`;
    return base.includes('?') ? `${base}&${extra}` : `${base}?${extra}`;
  }

  youtubeEmbed(service: ServiceItem): SafeResourceUrl | null {
    if (!service?.showYoutube || !service.youtubeUrl) return null;
    const key = String(service.youtubeUrl).trim();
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
    this.site.page('services').subscribe((page) => {
      if (page) this.c = page;
    });
    this.api.getServices().subscribe({
      next: (data) => {
        this.services = data;
        setTimeout(() => this.bindServiceViews(), 0);
        this.route.fragment.subscribe(frag => {
          if (frag) {
            setTimeout(() => {
              const element = document.getElementById(frag);
              if (element) {
                element.scrollIntoView({ behavior: 'smooth' });
              }
            }, 100);
          }
        });
      },
      error: (err) => console.error(err)
    });
  }

  ngAfterViewInit(): void {
    this.blocksSub = this.serviceBlocks?.changes.subscribe(() => this.bindServiceViews());
    this.bindServiceViews();
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
    this.blocksSub?.unsubscribe();
  }

  private bindServiceViews(): void {
    if (typeof IntersectionObserver === 'undefined') return;
    this.observer?.disconnect();
    this.observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.getAttribute('data-service-id');
        if (!id || this.viewedIds.has(id)) return;
        this.viewedIds.add(id);
        this.api.trackServiceView(id).subscribe();
        this.observer?.unobserve(entry.target);
      });
    }, { threshold: 0.35 });
    this.serviceBlocks?.forEach((block) => this.observer?.observe(block.nativeElement));
  }
}
