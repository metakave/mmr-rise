import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { SeoService } from '../../services/seo.service';
import { SiteContentService } from '../../services/site-content.service';
import { CmsLinkComponent } from '../../components/cms-link/cms-link.component';

@Component({
  selector: 'app-training-portfolio',
  standalone: true,
  imports: [CommonModule, FormsModule, CmsLinkComponent],
  template: `
    <!-- Hero -->
    <section class="bg-white dark:bg-gradient-to-b dark:from-brand-dark dark:via-brand-navy dark:to-brand-dark text-slate-900 dark:text-white py-16 lg:py-20 border-b border-slate-200 dark:border-slate-800 transition-colors duration-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="max-w-3xl space-y-4">
          <span class="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-brand-accent bg-brand-accent/15 dark:bg-brand-accent/20 px-3 py-1 rounded-full border border-brand-accent/30">
            {{ c.hero?.eyebrow || 'Corporate Training Portfolio • 24 Programs' }}
          </span>
          <h1 class="text-4xl sm:text-5xl font-extrabold tracking-tight font-cinzel text-slate-900 dark:text-white">
            {{ c.hero?.title || 'Corporate Training Programs' }}
          </h1>
          <p class="text-lg text-slate-600 dark:text-slate-300 font-light leading-relaxed">
            {{ c.hero?.intro || 'Practical, tailored corporate training across 5 core areas. Delivered in English and Bangla.' }}
          </p>
          <div class="pt-2 flex flex-wrap gap-3">
            <app-cms-link [path]="c.hero?.primaryButton?.path || '/contact?interest=Training'" [label]="c.hero?.primaryButton?.label || 'Request a Training Proposal →'"
               className="px-6 py-3 rounded-xl bg-gradient-to-r from-brand-accent to-brand-accentLight text-brand-dark font-bold text-xs uppercase tracking-wider shadow-gold-glow hover:brightness-110 transition"></app-cms-link>
            <app-cms-link [path]="c.hero?.secondaryButton?.path || '/booking'" [label]="c.hero?.secondaryButton?.label || 'Book Needs Diagnostic Call'"
               className="px-6 py-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 font-semibold text-xs uppercase tracking-wider hover:bg-slate-200 dark:hover:bg-slate-700 transition"></app-cms-link>
          </div>
        </div>
      </div>
    </section>

    <!-- 5-Step Training Approach -->
    <section class="py-12 bg-slate-50 dark:bg-brand-navy/30 border-b border-slate-200 dark:border-slate-800 transition-colors duration-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 class="text-xl font-extrabold font-cinzel text-slate-900 dark:text-white mb-6">{{ c.approachTitle || 'Our 5-Step Training Approach' }}</h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 text-xs">
          <div *ngFor="let step of approachSteps" class="bg-white dark:bg-slate-900/90 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1.5">
            <div class="font-extrabold text-brand-accent uppercase tracking-wider">{{ step.title }}</div>
            <p class="text-slate-600 dark:text-slate-300 leading-relaxed">{{ step.desc }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Filter & 24 Programs Grid -->
    <section class="py-16 bg-white dark:bg-brand-dark min-h-screen transition-colors duration-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">

        <!-- Filter Bar -->
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
          <div class="flex flex-wrap gap-2 text-xs font-semibold">
            <button *ngFor="let area of areas"
                    (click)="selectedArea = area"
                    [ngClass]="selectedArea === area
                      ? 'bg-brand-accent text-brand-dark shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'"
                    class="px-3.5 py-2 rounded-xl transition cursor-pointer">
              {{ area }} ({{ countByArea(area) }})
            </button>
          </div>

          <input type="text" [(ngModel)]="searchQuery" [placeholder]="c.searchPlaceholder || 'Search 24 programs, modules, or outcomes...'"
                 class="w-full lg:w-72 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-brand-accent">
        </div>

        <!-- Program Cards -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div *ngFor="let p of filteredPrograms"
               class="bg-white dark:bg-slate-900/90 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-7 shadow-sm hover:border-brand-accent/60 transition flex flex-col justify-between space-y-5">
            <div class="space-y-3">
              <div class="flex items-center justify-between gap-2">
                <span class="text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-900/30 text-brand-blue border border-blue-200 dark:border-blue-800">
                  #{{ p.number }} &bull; {{ p.area }}
                </span>
              </div>

              <h3 class="text-xl font-bold font-cinzel text-slate-900 dark:text-white">{{ p.title }}</h3>
              <p class="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{{ p.overview }}</p>

              <div class="text-xs text-slate-600 dark:text-slate-400 space-y-1 bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-700/60">
                <div><strong class="text-slate-800 dark:text-slate-200">Best for:</strong> {{ p.bestFor }}</div>
                <div><strong class="text-slate-800 dark:text-slate-200">Participants leave with:</strong> {{ p.outcome }}</div>
              </div>

              <!-- Expandable Modules -->
              <div *ngIf="expandedId === p.id" class="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5 text-xs">
                <div class="font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">Program Modules</div>
                <ol class="list-decimal list-inside space-y-1 text-slate-600 dark:text-slate-300">
                  <li *ngFor="let mod of p.modules">{{ mod }}</li>
                </ol>
                <div class="pt-1 text-slate-500 dark:text-slate-400">
                  <strong class="text-slate-700 dark:text-slate-300">Methodology:</strong> {{ p.methodology }}
                </div>
              </div>
            </div>

            <div class="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <button type="button" (click)="toggleExpand(p.id)"
                      class="text-xs font-bold text-brand-blue hover:underline cursor-pointer">
                {{ expandedId === p.id ? 'Hide Modules ▲' : 'View ' + p.modules.length + ' Modules ▼' }}
              </button>
              <app-cms-link [path]="c.proposalPath || '/contact?interest=Training'" [label]="c.proposalLabel || 'Request Proposal →'"
                 className="text-xs font-bold text-brand-accent hover:underline"></app-cms-link>
            </div>
          </div>
        </div>

      </div>
    </section>
  `
})
export class TrainingPortfolioComponent implements OnInit {
  programs: any[] = [];
  c: any = {};
  selectedArea = 'All';
  searchQuery = '';
  expandedId: string | null = null;

  areas = [
    'All',
    'Leadership and people',
    'Execution and delivery',
    'Thinking skills',
    'Business and stakeholder',
    'Communication'
  ];

  approachSteps = [
    { title: '1. Diagnose First', desc: 'A short needs conversation with the sponsor and participants before content is fixed.' },
    { title: '2. Practice Over Lecture', desc: 'A third to a half of each session is exercises, role-plays and live work cases.' },
    { title: '3. Tools People Keep', desc: 'Every program leaves templates, checklists or frameworks used the very next week.' },
    { title: '4. Coaching Follow-Through', desc: 'Optional group or 1:1 coaching after the workshop to turn learning into changed behavior.' },
    { title: '5. Measured Outcomes', desc: 'Pre- and post-session self-assessment, plus a follow-up check with the sponsor.' }
  ];

  constructor(private api: ApiService, private seo: SeoService, private site: SiteContentService) {}

  ngOnInit(): void {
    this.site.page('training-portfolio').subscribe((page) => {
      if (!page) return;
      this.c = page;
      if (page.approachSteps?.length) this.approachSteps = page.approachSteps;
    });
    this.api.getTrainingPortfolio().subscribe(data => {
      this.programs = data;
      this.seo.updateMeta({
        title: 'Corporate Training Portfolio (24 Programs) | MMR Rise',
        description: 'Explore 24 practical corporate training programs by MMR Rise across Leadership, Execution, Thinking Skills, Business & Stakeholder Engagement, and Communication.',
        url: 'https://mmrrise.com/training-portfolio',
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: 'MMR Rise Corporate Training Portfolio',
          numberOfItems: data.length,
          itemListElement: data.map((p, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            item: {
              '@type': 'Course',
              name: p.title,
              description: p.overview,
              provider: {
                '@type': 'Organization',
                name: 'MMR Rise',
                sameAs: 'https://mmrrise.com'
              }
            }
          }))
        }
      });
    });
  }

  countByArea(area: string): number {
    if (area === 'All') return this.programs.length;
    return this.programs.filter(p => p.area === area).length;
  }

  get filteredPrograms(): any[] {
    const q = this.searchQuery.trim().toLowerCase();
    return this.programs.filter(p => {
      const matchesArea = this.selectedArea === 'All' || p.area === this.selectedArea;
      const matchesQuery = !q ||
        p.title.toLowerCase().includes(q) ||
        p.overview.toLowerCase().includes(q) ||
        p.bestFor.toLowerCase().includes(q) ||
        p.outcome.toLowerCase().includes(q);
      return matchesArea && matchesQuery;
    });
  }

  toggleExpand(id: string): void {
    this.expandedId = this.expandedId === id ? null : id;
  }
}
