import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ApiService } from '../../services/api.service';
import { SeoService } from '../../services/seo.service';
import { SiteContentService } from '../../services/site-content.service';
import { CmsLinkComponent } from '../../components/cms-link/cms-link.component';
import { CmsBlocksComponent } from '../../components/cms-blocks/cms-blocks.component';

@Component({
  selector: 'app-about-mmr',
  standalone: true,
  imports: [CommonModule, CmsLinkComponent, CmsBlocksComponent],
  template: `
    <!-- Header Hero -->
    <section class="bg-white dark:bg-gradient-to-b dark:from-brand-dark dark:via-brand-navy dark:to-brand-dark text-slate-900 dark:text-white py-16 lg:py-24 border-b border-slate-200 dark:border-slate-800 transition-colors duration-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="max-w-3xl space-y-4">
          <span class="text-xs font-bold uppercase tracking-widest text-brand-accent bg-brand-accent/15 dark:bg-brand-accent/20 px-3 py-1 rounded-full border border-brand-accent/30">
            {{ c.hero?.eyebrow || 'About The Founder & Executive Coach' }}
          </span>
          <h1 class="text-4xl sm:text-5xl font-extrabold tracking-tight font-cinzel text-slate-900 dark:text-white">
            {{ c.hero?.title || 'Mukhlesur Rahman' }}
          </h1>
          <p class="text-lg text-brand-accent font-medium">
            {{ c.hero?.subtitle || 'PMP, PgMP, PfMP, PCC, DTM • Executive Coach | Trainer | Strategic Advisor' }}
          </p>
          <p class="text-base sm:text-lg text-slate-600 dark:text-slate-300 font-light leading-relaxed">
            {{ c.hero?.body || 'Partnering with CXOs, rising managers, and HR leaders with over two decades of corporate leadership across telecom, technology, and strategic management.' }}
          </p>
        </div>
      </div>
    </section>

    <!-- Detailed Biography & Credentials -->
    <section class="py-20 bg-white dark:bg-brand-dark transition-colors duration-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          <!-- Left Column: Portrait & Key Credentials Card -->
          <div class="lg:col-span-5 space-y-6">
            <div class="bg-white dark:bg-brand-navy text-slate-900 dark:text-white rounded-3xl p-8 border border-slate-200 dark:border-slate-800 shadow-xl relative overflow-hidden">
              <div class="w-44 h-44 rounded-2xl overflow-hidden mx-auto mb-6 shadow-xl border-2 border-brand-accent/70 bg-slate-100 dark:bg-slate-900 ring-4 ring-brand-accent/20">
                <img [src]="portraitSrc" [alt]="c.portraitAlt || profile?.name || 'Mukhlesur Rahman'" class="w-full h-full object-cover object-top">
              </div>
              <h3 class="text-2xl font-bold text-center font-cinzel text-slate-900 dark:text-white">{{ c.cardName || profile?.name || 'Mukhlesur Rahman' }}</h3>
              <p class="text-xs text-brand-accent text-center font-semibold uppercase tracking-wider mt-1">{{ c.cardCredentials || profile?.postNominals || 'PMP, PgMP, PfMP, PCC, DTM' }}</p>
              <p class="text-[11px] text-slate-500 dark:text-slate-400 text-center mt-0.5">{{ c.cardLocation || profile?.contact?.location || 'Dhaka, Bangladesh' }}</p>
              
              <div class="mt-8 space-y-4 text-xs">
                <div *ngFor="let stat of visibleStats" class="border-t border-slate-200 dark:border-slate-800 pt-4 flex justify-between gap-3">
                  <span class="text-slate-500 dark:text-slate-400">{{ stat.label }}</span>
                  <span class="text-slate-900 dark:text-white font-bold text-right">{{ stat.value }}</span>
                </div>
                <div class="border-t border-slate-200 dark:border-slate-800 pt-4 flex justify-between">
                  <span class="text-slate-500 dark:text-slate-400">Direct Contact:</span>
                  <a [href]="'mailto:' + (contact.email || 'contact@mmrrise.com')" class="text-brand-accent font-bold hover:underline">{{ contact.email || 'contact@mmrrise.com' }}</a>
                </div>
              </div>

              <div class="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col gap-3">
                <app-cms-link [path]="c.primaryButton?.path || '/booking'" [label]="c.primaryButton?.label || 'Book Initial Discovery Call'"
                  className="w-full block text-center py-3 rounded-xl bg-gradient-to-r from-brand-accent to-brand-accentLight text-brand-dark font-bold text-xs uppercase tracking-wider hover:brightness-110 transition shadow-gold-glow"></app-cms-link>
                <app-cms-link [path]="c.secondaryButton?.path || contact.linkedin || 'https://www.linkedin.com/in/coachmmr'" [label]="c.secondaryButton?.label || 'Connect on LinkedIn →'"
                  className="w-full block text-center py-2.5 rounded-xl bg-brand-blue hover:bg-brand-blueLight text-white font-semibold text-xs transition shadow-blue-glow"></app-cms-link>
              </div>
            </div>

            <!-- Credentials Box -->
            <div class="bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-3 shadow-sm">
              <h4 class="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">{{ c.credentialsTitle || 'Credentials & Certifications' }}</h4>
              <ul class="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                <li *ngFor="let cred of profile?.credentials" class="flex items-start gap-2">
                  <span class="text-brand-accent font-bold">✔</span>
                  <span>{{ cred }}</span>
                </li>
              </ul>
            </div>
          </div>

          <!-- Right Column: Biography & Philosophy -->
          <div class="lg:col-span-7 space-y-8">
            <div>
              <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mb-4 font-cinzel">
                {{ c.storyTitle || 'Two Decades of Corporate Leadership & Executive Mastery' }}
              </h2>
              <div class="prose prose-slate text-slate-600 dark:text-slate-300 text-sm leading-relaxed space-y-4">
                <p>
                  {{ profile?.bioFull }}
                </p>
                <p>
                  {{ c.storyExtra || 'MMR Rise combines four integrated service lines: Executive Coaching, Corporate Training, Strategic Advisory, and TechRise. Grounded in more than two decades of corporate leadership across telecom and technology, Mohammad Mukhlesur Rahman brings frontline perspective from running a country operation, negotiating multi-million-dollar agreements, dealing with regulatory bodies, and building high-performance executive teams.' }}
                </p>
              </div>
            </div>

            <div *ngIf="youtubeEmbed" class="space-y-3">
              <div class="flex items-center gap-2">
                <span class="text-xs font-bold uppercase tracking-widest text-brand-accent bg-brand-accent/15 dark:bg-brand-accent/20 px-3 py-1 rounded-full border border-brand-accent/30">
                  {{ c.videoEyebrow || 'Watch' }}
                </span>
              </div>
              <h3 class="text-xl font-bold text-slate-900 dark:text-white font-cinzel">
                {{ c.videoTitle || 'Featured talk & thought leadership' }}
              </h3>
              <div class="rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-lg aspect-video bg-black">
                <iframe [src]="youtubeEmbed" class="w-full h-full" title="Founder video" allowfullscreen loading="lazy"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"></iframe>
              </div>
            </div>

            <!-- Career History Table -->
            <div *ngIf="profile?.careerHistory?.length" class="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
              <h3 class="text-xl font-bold text-slate-900 dark:text-white font-cinzel">{{ c.careerTitle || 'Career History' }}</h3>
              <div class="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 shadow-sm">
                <div *ngFor="let item of profile.careerHistory"
                     class="p-4 sm:px-6 border-b last:border-b-0 border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-12 gap-2 text-xs sm:text-sm">
                  <div class="sm:col-span-3 font-bold text-brand-accent">{{ item.period }}</div>
                  <div class="sm:col-span-3 font-bold text-slate-900 dark:text-white">{{ item.organization }}</div>
                  <div class="sm:col-span-6 text-slate-600 dark:text-slate-300">{{ item.role }}</div>
                </div>
              </div>
            </div>

            <!-- Proven Track Record Milestones -->
            <div class="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
              <h3 class="text-xl font-bold text-slate-900 dark:text-white font-cinzel">{{ c.trackTitle || 'Executive Track Record' }}</h3>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div *ngFor="let item of c.track || defaultTrack" class="p-5 rounded-xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div class="text-brand-accent font-extrabold text-sm mb-1 uppercase tracking-wider">{{ item.kicker }}</div>
                  <h4 class="font-bold text-slate-800 dark:text-slate-200 text-sm mb-1">{{ item.title }}</h4>
                  <p class="text-xs text-slate-600 dark:text-slate-400">{{ item.text }}</p>
                </div>
              </div>
            </div>

            <!-- Education & Executive Development -->
            <div class="p-6 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 space-y-3">
              <h4 class="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">{{ c.educationTitle || 'Academic & Executive Education' }}</h4>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-700 dark:text-slate-300">
                <div *ngFor="let item of c.education || defaultEducation" class="p-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60">
                  <strong class="text-slate-900 dark:text-white block">{{ item.title }}</strong>
                  {{ item.text }}
                </div>
              </div>
            </div>

            <!-- How I Coach & What Clients Work On (From Coach Profile) -->
            <div class="space-y-6 pt-4 border-t border-slate-200 dark:border-slate-800">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div class="p-6 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 space-y-3">
                  <h3 class="text-base font-bold font-cinzel text-slate-900 dark:text-white">{{ c.howTitle || 'How I Coach' }}</h3>
                  <ul class="space-y-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    <li *ngFor="let item of c.howItems || defaultHow"><strong class="text-slate-900 dark:text-white">{{ item.title }}</strong> {{ item.text }}</li>
                  </ul>
                </div>

                <div class="p-6 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 space-y-3">
                  <h3 class="text-base font-bold font-cinzel text-slate-900 dark:text-white">{{ c.workTitle || 'What Clients Work On' }}</h3>
                  <ul class="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                    <li *ngFor="let item of c.workItems || defaultWork" class="flex items-start gap-2"><span class="text-brand-accent font-bold">&#10003;</span> {{ item }}</li>
                  </ul>
                </div>
              </div>
            </div>

            <!-- 4 Pillars of Coaching Philosophy -->
            <div class="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
              <h3 class="text-xl font-bold text-slate-900 dark:text-white">{{ c.philosophyTitle || 'Coaching & Advisory Philosophy' }}</h3>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div *ngFor="let item of c.philosophy || defaultPhilosophy" class="p-5 rounded-xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div class="text-brand-accent font-extrabold text-lg mb-1">{{ item.number }}</div>
                  <h4 class="font-bold text-slate-800 dark:text-slate-200 text-sm mb-1">{{ item.title }}</h4>
                  <p class="text-xs text-slate-600 dark:text-slate-400">{{ item.text }}</p>
                </div>
              </div>
            </div>

            <!-- Executive Quote Block -->
            <div class="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-slate-900 dark:to-brand-navy border-l-4 border-brand-accent p-6 rounded-r-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <blockquote class="italic text-slate-800 dark:text-slate-200 text-sm font-medium leading-relaxed">
                "{{ c.quote || 'Leadership is not a title; it is the courage to create clarity in ambiguity, instill belief in times of crisis, and build an environment where others rise to their highest potential.' }}"
              </blockquote>
              <div class="mt-3 text-xs font-bold text-brand-dark dark:text-brand-accent tracking-wide uppercase">
                {{ c.quoteBy || '— Mukhlesur Rahman, PMP, PgMP, PfMP, PCC, DTM' }}
              </div>
            </div>

            <div class="flex gap-4 pt-4">
              <app-cms-link [path]="c.servicesButton?.path || '/services'" [label]="c.servicesButton?.label || 'Explore Consulting Services'"
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-brand-accent to-brand-accentLight text-brand-dark font-bold text-xs tracking-wider uppercase hover:brightness-110 transition shadow-gold-glow"></app-cms-link>
              <app-cms-link [path]="c.coursesButton?.path || '/courses'" [label]="c.coursesButton?.label || 'View Courses & Workshops'"
                className="px-6 py-3 rounded-xl bg-brand-blue hover:bg-brand-blueLight text-white font-semibold text-xs tracking-wider uppercase transition shadow-blue-glow"></app-cms-link>
            </div>

          </div>

        </div>
      </div>
    </section>
    <app-cms-blocks [blocks]="c.extraBlocks"></app-cms-blocks>
  `
})
export class AboutMmrComponent implements OnInit {
  profile: any = null;
  c: any = {};
  contact: any = { email: 'contact@mmrrise.com', linkedin: 'https://www.linkedin.com/in/coachmmr' };
  youtubeEmbed: SafeResourceUrl | null = null;
  defaultStats = [
    { label: 'Corporate Leadership:', value: '20+ Years' },
    { label: 'Mentoring & Training:', value: '1,000+ Hours' },
    { label: 'P&L Accountability:', value: '~US$40M (NEC Corp)' }
  ];

  get portraitSrc(): string {
    if (this.c?.portrait) return this.c.portrait;
    if (this.profile?.image) return this.profile.image;
    if (this.profile?.useYoutubeThumbnail && this.profile?.youtubeThumbnail) return this.profile.youtubeThumbnail;
    return 'mukhlasur-rahaman.jpg';
  }

  get visibleStats(): Array<{ label: string; value: string }> {
    const fromPage = Array.isArray(this.c?.cardStats)
      ? this.c.cardStats.filter((item: any) => item && String(item.value || '').trim())
      : [];
    if (fromPage.length) return fromPage;
    const fromProfile = Array.isArray(this.profile?.stats)
      ? this.profile.stats.filter((item: any) => item && item.visible !== false && String(item.value || '').trim())
      : [];
    if (fromProfile.length) return fromProfile;
    return this.defaultStats;
  }
  defaultEducation = [
    { title: 'BUET', text: 'B.Sc. in Engineering' },
    { title: 'IBA, University of Dhaka', text: 'Master of Business Administration (MBA)' },
    { title: 'INSEAD', text: 'Leadership Development Programme' },
    { title: 'Cornell University', text: 'Senior Executive Leadership Program (CEO Track)' }
  ];
  defaultHow = [
    { title: 'Client-led:', text: 'You set the agenda; I hold the space, ask the questions and challenge where useful.' },
    { title: 'Grounded in ICF standards:', text: 'Practised to the ICF Code of Ethics and core competencies, with strict confidentiality.' },
    { title: 'Structured, not scripted:', text: 'Begins with a clarity conversation, then agreed goals, regular sessions and periodic progress reviews.' },
    { title: 'Focused on action:', text: 'Insight is turned into practice between sessions — leadership is a practice.' }
  ];
  defaultWork = [
    'Gaining clarity on direction, priorities and decisions',
    'Building grounded confidence and executive presence',
    'Leading through change, ambiguity and high-stakes situations',
    'Influencing stakeholders, boards and senior teams',
    'Navigating leadership and career transitions',
    'Making ethical, values-led decisions under pressure',
    'Developing others and building a coaching culture'
  ];
  defaultPhilosophy = [
    { number: '01. Strategic Clarity', title: 'C-Suite Focus', text: 'Stripping away corporate clutter to zero in on the 20% of levers that produce 80% of enterprise momentum.' },
    { number: '02. Execution Discipline', title: 'PMO Governance', text: 'Instilling ironclad project accountability so deadlines are honored and resource waste is eradicated.' },
    { number: '03. Psychological Safety', title: 'Fearless Innovation', text: 'Cultivating an environment where teams speak truth to power and solve roadblocks collaboratively.' },
    { number: '04. Sustained Mastery', title: 'Continuous Evolution', text: 'Embedding repeatable operational habits and coaching rituals that sustain performance long after the engagement concludes.' }
  ];
  defaultTrack = [
    { kicker: 'NEC Corporation', title: 'Country Rep & General Manager', text: 'Full P&L accountability managing approximately US$40 million in annual enterprise and telecommunications business in Bangladesh.' },
    { kicker: 'Banglalink (VEON Group)', title: 'Head of Regulatory & Wholesale', text: 'Led Regulatory Operations, Wholesale Business, Corporate Communications, and delivered ~US$2 million Capex savings via fiber-exchange arrangements.' },
    { kicker: 'Betopia Group', title: 'Adviser to Chairman & CEO', text: 'Advising group leadership since 2021 on building internal leadership teams, management pipelines, coaching, and organizational alignment.' },
    { kicker: 'Good Neighbors Bangladesh', title: 'Steering Committee (Board) Member', text: 'Serving on the governance board contributing to strategic direction, executive stewardship, and sustainable social impact.' }
  ];

  constructor(
    private api: ApiService,
    private seo: SeoService,
    private site: SiteContentService,
    private sanitizer: DomSanitizer
  ) {}

  ngOnInit(): void {
    this.site.load().subscribe((data) => {
      if (data?.pages?.['about-mmr']) this.c = data.pages['about-mmr'];
      if (data?.site?.contact) this.contact = data.site.contact;
    });
    this.seo.updateMeta({
      title: 'Mohammad Mukhlesur Rahman, PCC | Executive Coach & Founder of MMR Rise',
      description: 'Coach Profile of Mohammad Mukhlesur Rahman (ICF PCC, PMP, PgMP, PfMP, CPOA, DTM) — 1,000+ coaching hours and 20+ years of leadership across NEC Corporation and Banglalink.',
      url: 'https://mmrrise.com/about-mmr'
    });
    this.api.getProfile().subscribe({
      next: (data) => {
        this.profile = data;
        this.youtubeEmbed = this.buildYoutubeEmbed(data);
      },
      error: (err) => console.error(err)
    });
  }

  private buildYoutubeEmbed(profile: any): SafeResourceUrl | null {
    if (!profile?.showYoutube || !profile?.youtubeUrl) return null;
    const id = this.extractYoutubeId(String(profile.youtubeUrl));
    if (!id) return null;
    return this.sanitizer.bypassSecurityTrustResourceUrl(`https://www.youtube.com/embed/${id}`);
  }

  private extractYoutubeId(url: string): string | null {
    try {
      const parsed = new URL(url.trim());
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
}
