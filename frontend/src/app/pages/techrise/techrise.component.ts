import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SiteContentService } from '../../services/site-content.service';
import { CmsLinkComponent } from '../../components/cms-link/cms-link.component';
import { CmsBlocksComponent } from '../../components/cms-blocks/cms-blocks.component';

@Component({
  selector: 'app-techrise',
  standalone: true,
  imports: [CommonModule, RouterLink, CmsLinkComponent, CmsBlocksComponent],
  template: `
    <!-- Hero -->
    <section class="bg-white dark:bg-gradient-to-b dark:from-brand-dark dark:via-brand-navy dark:to-brand-dark text-slate-900 dark:text-white py-16 lg:py-24 border-b border-slate-200 dark:border-slate-800 transition-colors duration-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="max-w-3xl space-y-5">
          <span class="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-brand-accent bg-brand-accent/15 dark:bg-brand-accent/20 px-3 py-1 rounded-full border border-brand-accent/30">
            {{ c.hero?.eyebrow || 'TechRise • Technology Localization & Market Access' }}
          </span>
          <h1 class="text-4xl sm:text-5xl font-extrabold tracking-tight font-cinzel text-slate-900 dark:text-white leading-tight">
            {{ c.hero?.title || 'Making global technology work for' }} <span class="gold-gradient-text">{{ c.hero?.highlight || 'Bangladesh.' }}</span>
          </h1>
          <p class="text-lg text-slate-600 dark:text-slate-300 font-light leading-relaxed">
            {{ c.hero?.text || 'Good technology does not succeed in a new market on its own. It has to fit local customers, local partners and local policy.' }}
          </p>
          <div class="pt-3 flex flex-wrap gap-4">
            <app-cms-link [path]="c.hero?.primaryButton?.path || '/contact?interest=TechRise'" [label]="c.hero?.primaryButton?.label || 'Partner with TechRise →'"
               className="px-7 py-3.5 rounded-xl bg-gradient-to-r from-brand-accent to-brand-accentLight text-brand-dark font-bold text-xs uppercase tracking-wider shadow-gold-glow hover:brightness-110 transition"></app-cms-link>
            <app-cms-link [path]="c.hero?.secondaryButton?.path || '/services'" [label]="c.hero?.secondaryButton?.label || 'All MMR Rise Services'"
               className="px-7 py-3.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold text-xs uppercase tracking-wider border border-slate-300 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 transition"></app-cms-link>
          </div>
        </div>
      </div>
    </section>

    <!-- 4-Pillar Model: Localize, Navigate, Connect, Deliver -->
    <section class="py-16 bg-slate-50 dark:bg-brand-dark border-b border-slate-200 dark:border-slate-800 transition-colors duration-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="max-w-2xl mb-12">
          <h2 class="text-2xl sm:text-3xl font-extrabold font-cinzel text-slate-900 dark:text-white mb-2">
            {{ c.how?.title || 'How TechRise Works' }}
          </h2>
          <p class="text-sm text-slate-600 dark:text-slate-400">
            {{ c.how?.intro || 'Led by Mohammad Mukhlesur Rahman, drawing on 20+ years across pre-sales engineering, country leadership, wholesale, and regulatory affairs.' }}
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div *ngFor="let p of pillars"
               class="bg-white dark:bg-slate-900/90 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm hover:border-brand-accent/70 transition">
            <div class="text-xs font-extrabold uppercase tracking-widest text-brand-accent mb-2">{{ p.step }}</div>
            <h3 class="text-xl font-bold font-cinzel text-slate-900 dark:text-white mb-2">{{ p.title }}</h3>
            <p class="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{{ p.description }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Where We Work -->
    <section class="py-16 bg-white dark:bg-brand-dark border-b border-slate-200 dark:border-slate-800 transition-colors duration-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="max-w-2xl mb-12">
          <span class="text-xs font-bold uppercase tracking-widest text-brand-accent">{{ c.sectorsIntro?.eyebrow || 'Domain Coverage' }}</span>
          <h2 class="text-3xl font-extrabold font-cinzel text-slate-900 dark:text-white mt-1 mb-3">
            {{ c.sectorsIntro?.title || 'Where We Work' }}
          </h2>
          <p class="text-sm text-slate-600 dark:text-slate-400">
            {{ c.sectorsIntro?.text || 'Selected technology sectors where TechRise bridges global providers and Bangladeshi buyers.' }}
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div *ngFor="let area of sectors"
               class="rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 p-6 space-y-2 hover:border-brand-blue/60 transition">
            <h3 class="font-bold text-base text-slate-900 dark:text-white">{{ area.title }}</h3>
            <p class="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{{ area.description }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Engagement Models & CTA -->
    <section class="py-16 bg-slate-50 dark:bg-brand-navy/30 transition-colors duration-200">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 sm:p-12 shadow-executive space-y-8">
          <div class="space-y-2">
            <span class="text-xs font-bold uppercase tracking-widest text-brand-accent">{{ c.engage?.eyebrow || 'Commercial Structure' }}</span>
            <h2 class="text-2xl sm:text-3xl font-extrabold font-cinzel text-slate-900 dark:text-white">
              {{ c.engage?.title || 'How We Engage' }}
            </h2>
            <p class="text-sm text-slate-600 dark:text-slate-300">
              {{ c.engage?.intro || 'Flexible market-entry structures with contracts kept directly between the technology provider and its customer.' }}
            </p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div *ngFor="let model of c.engage?.models || defaultModels" class="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
              <div class="font-bold text-slate-900 dark:text-white mb-1">{{ model.title }}</div>
              <p class="text-xs text-slate-600 dark:text-slate-400">{{ model.text }}</p>
            </div>
          </div>

          <div class="pt-2 flex flex-wrap items-center gap-4">
            <app-cms-link [path]="c.engage?.primaryButton?.path || '/contact?interest=TechRise'" [label]="c.engage?.primaryButton?.label || 'Partner with TechRise →'"
               className="px-7 py-3.5 rounded-xl bg-gradient-to-r from-brand-accent to-brand-accentLight text-brand-dark font-bold text-xs uppercase tracking-wider shadow-gold-glow hover:brightness-110 transition"></app-cms-link>
            <app-cms-link [path]="c.engage?.secondaryButton?.path || 'https://wa.me/8801714113030'" [label]="c.engage?.secondaryButton?.label || 'WhatsApp +880 1714 113030'"
               className="px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider transition"></app-cms-link>
          </div>
        </div>
      </div>
    </section>
    <app-cms-blocks [blocks]="c.extraBlocks"></app-cms-blocks>
  `
})
export class TechriseComponent implements OnInit {
  c: any = {};
  defaultModels = [
    { title: 'Advisory Retainer', text: 'Ongoing strategic counsel, regulatory intelligence, and executive stakeholder access.' },
    { title: 'Market-Entry & Localization Project', text: 'Scoped go-to-market design, licensing roadmap, partner selection, and pilot launch.' },
    { title: 'Commission-Based Business Development', text: 'Outcome-aligned commercial representation with direct provider-to-customer contracts.' }
  ];
  pillars = [
    {
      step: '01 · Localize',
      title: 'Localize',
      description: 'Adapt the offer to the market: use cases, pricing, packaging, local partners, distribution and support models.'
    },
    {
      step: '02 · Navigate',
      title: 'Navigate',
      description: 'Map the policy and licensing path, prepare regulatory submissions, engage regulators and ministries, and take part in policy dialogue.'
    },
    {
      step: '03 · Connect',
      title: 'Connect',
      description: 'Open doors to operators, banks and financial institutions, enterprises and public-sector buyers.'
    },
    {
      step: '04 · Deliver',
      title: 'Deliver',
      description: 'Support technical pre-sales, proposals and tenders, pilots and proofs of concept, and the partner relationship after go-live.'
    }
  ];

  sectors = [
    {
      title: 'Satellite & Broadband Connectivity',
      description: 'Localize consumer and enterprise plans, find distribution and installation partners, and navigate licensing and gateway requirements.'
    },
    {
      title: 'Fintech & Financial Services',
      description: 'Bring payments, digital banking, eKYC, fraud-detection and core-banking solutions to banks, payment providers and mobile financial services.'
    },
    {
      title: 'AI & Data',
      description: 'Position AI solutions for local enterprises and government, and support AI readiness, maturity and governance assessments.'
    },
    {
      title: 'Data Centers & Cloud',
      description: 'Match data-center, cloud and hosting solutions with enterprise and government demand, including data-localization requirements.'
    },
    {
      title: 'Telecom & Network Infrastructure',
      description: 'Infrastructure sharing, fiber, IoT and private-network solutions for operators and enterprises.'
    },
    {
      title: 'Cybersecurity',
      description: 'Introduce security solutions to banks, operators, enterprises and critical public infrastructure.'
    },
    {
      title: 'Enterprise Digital Transformation',
      description: 'ERP, CRM, automation and analytics solutions for local corporates and conglomerates.'
    },
    {
      title: 'Digital Public Infrastructure & e-Government',
      description: 'Digital identity, payments, data-exchange and smart-city projects, including public procurement processes.'
    },
    {
      title: 'Energy Technology',
      description: 'Renewable-energy, solar and smart-energy solutions for industry and utilities.'
    }
  ];

  constructor(private site: SiteContentService) {}

  ngOnInit(): void {
    this.site.page('techrise').subscribe((page) => {
      if (!page) return;
      this.c = page;
      if (page.pillars?.length) this.pillars = page.pillars;
      if (page.sectors?.length) this.sectors = page.sectors;
    });
  }
}
