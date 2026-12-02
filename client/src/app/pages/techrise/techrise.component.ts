import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-techrise',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <!-- Hero -->
    <section class="bg-white dark:bg-gradient-to-b dark:from-brand-dark dark:via-brand-navy dark:to-brand-dark text-slate-900 dark:text-white py-16 lg:py-24 border-b border-slate-200 dark:border-slate-800 transition-colors duration-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="max-w-3xl space-y-5">
          <span class="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-brand-accent bg-brand-accent/15 dark:bg-brand-accent/20 px-3 py-1 rounded-full border border-brand-accent/30">
            TechRise &bull; Technology Localization &amp; Market Access
          </span>
          <h1 class="text-4xl sm:text-5xl font-extrabold tracking-tight font-cinzel text-slate-900 dark:text-white leading-tight">
            Making global technology work for <span class="gold-gradient-text">Bangladesh.</span>
          </h1>
          <p class="text-lg text-slate-600 dark:text-slate-300 font-light leading-relaxed">
            Good technology does not succeed in a new market on its own. It has to fit local customers, local partners and local policy. TechRise helps technology providers localize their solutions for Bangladesh, and helps local enterprises, financial institutions and government bodies adopt them with confidence.
          </p>
          <div class="pt-3 flex flex-wrap gap-4">
            <a routerLink="/contact" [queryParams]="{ interest: 'TechRise' }"
               class="px-7 py-3.5 rounded-xl bg-gradient-to-r from-brand-accent to-brand-accentLight text-brand-dark font-bold text-xs uppercase tracking-wider shadow-gold-glow hover:brightness-110 transition">
              Partner with TechRise &rarr;
            </a>
            <a routerLink="/services"
               class="px-7 py-3.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold text-xs uppercase tracking-wider border border-slate-300 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 transition">
              All MMR Rise Services
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- 4-Pillar Model: Localize, Navigate, Connect, Deliver -->
    <section class="py-16 bg-slate-50 dark:bg-brand-dark border-b border-slate-200 dark:border-slate-800 transition-colors duration-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="max-w-2xl mb-12">
          <h2 class="text-2xl sm:text-3xl font-extrabold font-cinzel text-slate-900 dark:text-white mb-2">
            How TechRise Works
          </h2>
          <p class="text-sm text-slate-600 dark:text-slate-400">
            Led by Mohammad Mukhlesur Rahman, drawing on 20+ years across pre-sales engineering, country leadership (NEC Corporation), wholesale, and regulatory affairs (Banglalink).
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
          <span class="text-xs font-bold uppercase tracking-widest text-brand-accent">Domain Coverage</span>
          <h2 class="text-3xl font-extrabold font-cinzel text-slate-900 dark:text-white mt-1 mb-3">
            Where We Work
          </h2>
          <p class="text-sm text-slate-600 dark:text-slate-400">
            Selected technology sectors where TechRise bridges global providers and Bangladeshi enterprise, operator, financial, and public-sector buyers.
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
            <span class="text-xs font-bold uppercase tracking-widest text-brand-accent">Commercial Structure</span>
            <h2 class="text-2xl sm:text-3xl font-extrabold font-cinzel text-slate-900 dark:text-white">
              How We Engage
            </h2>
            <p class="text-sm text-slate-600 dark:text-slate-300">
              Flexible market-entry structures with contracts kept directly between the technology provider and its customer.
            </p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div class="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
              <div class="font-bold text-slate-900 dark:text-white mb-1">Advisory Retainer</div>
              <p class="text-xs text-slate-600 dark:text-slate-400">Ongoing strategic counsel, regulatory intelligence, and executive stakeholder access.</p>
            </div>
            <div class="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
              <div class="font-bold text-slate-900 dark:text-white mb-1">Market-Entry &amp; Localization Project</div>
              <p class="text-xs text-slate-600 dark:text-slate-400">Scoped go-to-market design, licensing roadmap, partner selection, and pilot launch.</p>
            </div>
            <div class="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
              <div class="font-bold text-slate-900 dark:text-white mb-1">Commission-Based Business Development</div>
              <p class="text-xs text-slate-600 dark:text-slate-400">Outcome-aligned commercial representation with direct provider-to-customer contracts.</p>
            </div>
          </div>

          <div class="pt-2 flex flex-wrap items-center gap-4">
            <a routerLink="/contact" [queryParams]="{ interest: 'TechRise' }"
               class="px-7 py-3.5 rounded-xl bg-gradient-to-r from-brand-accent to-brand-accentLight text-brand-dark font-bold text-xs uppercase tracking-wider shadow-gold-glow hover:brightness-110 transition">
              Partner with TechRise &rarr;
            </a>
            <a href="https://wa.me/8801714113030" target="_blank" rel="noopener"
               class="px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider transition">
              WhatsApp +880 1714 113030
            </a>
          </div>
        </div>
      </div>
    </section>
  `
})
export class TechriseComponent {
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
}
