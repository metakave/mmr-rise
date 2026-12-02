import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { SeoService } from '../../services/seo.service';

@Component({
  selector: 'app-about-mmr',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <!-- Header Hero -->
    <section class="bg-white dark:bg-gradient-to-b dark:from-brand-dark dark:via-brand-navy dark:to-brand-dark text-slate-900 dark:text-white py-16 lg:py-24 border-b border-slate-200 dark:border-slate-800 transition-colors duration-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="max-w-3xl space-y-4">
          <span class="text-xs font-bold uppercase tracking-widest text-brand-accent bg-brand-accent/15 dark:bg-brand-accent/20 px-3 py-1 rounded-full border border-brand-accent/30">
            About The Founder & Executive Coach
          </span>
          <h1 class="text-4xl sm:text-5xl font-extrabold tracking-tight font-cinzel text-slate-900 dark:text-white">
            Mukhlesur Rahman
          </h1>
          <p class="text-lg text-brand-accent font-medium">
            PMP, PgMP, PfMP, PCC, DTM &bull; Executive Coach | Trainer | Strategic Advisor
          </p>
          <p class="text-base sm:text-lg text-slate-600 dark:text-slate-300 font-light leading-relaxed">
            &ldquo;Organizations grow best when people grow with them.&rdquo; Partnering with CXOs, rising managers, and HR leaders with over two decades of corporate leadership across telecom, technology, and strategic management.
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
                <img src="mukhlasur-rahaman.jpg" alt="Mukhlesur Rahman" class="w-full h-full object-cover object-top">
              </div>
              <h3 class="text-2xl font-bold text-center font-cinzel text-slate-900 dark:text-white">Mukhlesur Rahman</h3>
              <p class="text-xs text-brand-accent text-center font-semibold uppercase tracking-wider mt-1">PMP, PgMP, PfMP, PCC, DTM</p>
              <p class="text-[11px] text-slate-500 dark:text-slate-400 text-center mt-0.5">Dhaka, Bangladesh</p>
              
              <div class="mt-8 space-y-4 text-xs">
                <div class="border-t border-slate-200 dark:border-slate-800 pt-4 flex justify-between">
                  <span class="text-slate-500 dark:text-slate-400">Corporate Leadership:</span>
                  <span class="text-slate-900 dark:text-white font-bold">20+ Years</span>
                </div>
                <div class="border-t border-slate-200 dark:border-slate-800 pt-4 flex justify-between">
                  <span class="text-slate-500 dark:text-slate-400">Mentoring & Training:</span>
                  <span class="text-slate-900 dark:text-white font-bold">1,000+ Hours</span>
                </div>
                <div class="border-t border-slate-200 dark:border-slate-800 pt-4 flex justify-between">
                  <span class="text-slate-500 dark:text-slate-400">P&L Accountability:</span>
                  <span class="text-slate-900 dark:text-white font-bold">~US$40M (NEC Corp)</span>
                </div>
                <div class="border-t border-slate-200 dark:border-slate-800 pt-4 flex justify-between">
                  <span class="text-slate-500 dark:text-slate-400">Direct Contact:</span>
                  <a href="mailto:contact@mmrrise.com" class="text-brand-accent font-bold hover:underline">contact&#64;mmrrise.com</a>
                </div>
              </div>

              <div class="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 space-y-3">
                <a routerLink="/booking" class="w-full block text-center py-3 rounded-xl bg-gradient-to-r from-brand-accent to-brand-accentLight text-brand-dark font-bold text-xs uppercase tracking-wider hover:brightness-110 transition shadow-gold-glow">
                  Book Initial Discovery Call
                </a>
                <a href="https://www.linkedin.com/in/coachmmr" target="_blank" rel="noopener" class="w-full block text-center py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold text-xs transition border border-slate-300 dark:border-slate-700">
                  Connect on LinkedIn &rarr;
                </a>
              </div>
            </div>

            <!-- Credentials Box -->
            <div class="bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-3 shadow-sm">
              <h4 class="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">Credentials & Certifications</h4>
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
                Two Decades of Corporate Leadership & Executive Mastery
              </h2>
              <div class="prose prose-slate text-slate-600 dark:text-slate-300 text-sm leading-relaxed space-y-4">
                <p>
                  {{ profile?.bioFull }}
                </p>
                <p>
                  MMR Rise combines four integrated service lines: <strong>Executive Coaching, Corporate Training, Strategic Advisory, and TechRise</strong>. Grounded in more than two decades of corporate leadership across telecom and technology, Mohammad Mukhlesur Rahman brings frontline perspective from running a country operation, negotiating multi-million-dollar agreements, dealing with regulatory bodies, and building high-performance executive teams.
                </p>
              </div>
            </div>

            <!-- Career History Table -->
            <div *ngIf="profile?.careerHistory?.length" class="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
              <h3 class="text-xl font-bold text-slate-900 dark:text-white font-cinzel">Career History</h3>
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
              <h3 class="text-xl font-bold text-slate-900 dark:text-white font-cinzel">Executive Track Record</h3>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div class="p-5 rounded-xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div class="text-brand-accent font-extrabold text-sm mb-1 uppercase tracking-wider">NEC Corporation</div>
                  <h4 class="font-bold text-slate-800 dark:text-slate-200 text-sm mb-1">Country Rep & General Manager</h4>
                  <p class="text-xs text-slate-600 dark:text-slate-400">Full P&L accountability managing approximately US$40 million in annual enterprise and telecommunications business in Bangladesh.</p>
                </div>
                <div class="p-5 rounded-xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div class="text-brand-accent font-extrabold text-sm mb-1 uppercase tracking-wider">Banglalink (VEON Group)</div>
                  <h4 class="font-bold text-slate-800 dark:text-slate-200 text-sm mb-1">Head of Regulatory & Wholesale</h4>
                  <p class="text-xs text-slate-600 dark:text-slate-400">Led Regulatory Operations, Wholesale Business, Corporate Communications, and delivered ~US$2 million Capex savings via fiber-exchange arrangements.</p>
                </div>
                <div class="p-5 rounded-xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div class="text-brand-accent font-extrabold text-sm mb-1 uppercase tracking-wider">Betopia Group</div>
                  <h4 class="font-bold text-slate-800 dark:text-slate-200 text-sm mb-1">Adviser to Chairman & CEO</h4>
                  <p class="text-xs text-slate-600 dark:text-slate-400">Advising group leadership since 2021 on building internal leadership teams, management pipelines, coaching, and organizational alignment.</p>
                </div>
                <div class="p-5 rounded-xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div class="text-brand-accent font-extrabold text-sm mb-1 uppercase tracking-wider">Good Neighbors Bangladesh</div>
                  <h4 class="font-bold text-slate-800 dark:text-slate-200 text-sm mb-1">Steering Committee (Board) Member</h4>
                  <p class="text-xs text-slate-600 dark:text-slate-400">Serving on the governance board contributing to strategic direction, executive stewardship, and sustainable social impact.</p>
                </div>
              </div>
            </div>

            <!-- Education & Executive Development -->
            <div class="p-6 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 space-y-3">
              <h4 class="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">Academic & Executive Education</h4>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-700 dark:text-slate-300">
                <div class="p-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60">
                  <strong class="text-slate-900 dark:text-white block">BUET</strong>
                  B.Sc. in Engineering
                </div>
                <div class="p-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60">
                  <strong class="text-slate-900 dark:text-white block">IBA, University of Dhaka</strong>
                  Master of Business Administration (MBA)
                </div>
                <div class="p-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60">
                  <strong class="text-slate-900 dark:text-white block">INSEAD</strong>
                  Leadership Development Programme
                </div>
                <div class="p-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60">
                  <strong class="text-slate-900 dark:text-white block">Cornell University</strong>
                  Senior Executive Leadership Program (CEO Track)
                </div>
              </div>
            </div>

            <!-- How I Coach & What Clients Work On (From Coach Profile) -->
            <div class="space-y-6 pt-4 border-t border-slate-200 dark:border-slate-800">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div class="p-6 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 space-y-3">
                  <h3 class="text-base font-bold font-cinzel text-slate-900 dark:text-white">How I Coach</h3>
                  <ul class="space-y-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    <li><strong class="text-slate-900 dark:text-white">Client-led:</strong> You set the agenda; I hold the space, ask the questions and challenge where useful.</li>
                    <li><strong class="text-slate-900 dark:text-white">Grounded in ICF standards:</strong> Practised to the ICF Code of Ethics and core competencies, with strict confidentiality.</li>
                    <li><strong class="text-slate-900 dark:text-white">Structured, not scripted:</strong> Begins with a clarity conversation, then agreed goals, regular sessions and periodic progress reviews.</li>
                    <li><strong class="text-slate-900 dark:text-white">Focused on action:</strong> Insight is turned into practice between sessions &mdash; leadership is a practice.</li>
                  </ul>
                </div>

                <div class="p-6 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 space-y-3">
                  <h3 class="text-base font-bold font-cinzel text-slate-900 dark:text-white">What Clients Work On</h3>
                  <ul class="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                    <li class="flex items-start gap-2"><span class="text-brand-accent font-bold">&#10003;</span> Gaining clarity on direction, priorities and decisions</li>
                    <li class="flex items-start gap-2"><span class="text-brand-accent font-bold">&#10003;</span> Building grounded confidence and executive presence</li>
                    <li class="flex items-start gap-2"><span class="text-brand-accent font-bold">&#10003;</span> Leading through change, ambiguity and high-stakes situations</li>
                    <li class="flex items-start gap-2"><span class="text-brand-accent font-bold">&#10003;</span> Influencing stakeholders, boards and senior teams</li>
                    <li class="flex items-start gap-2"><span class="text-brand-accent font-bold">&#10003;</span> Navigating leadership and career transitions</li>
                    <li class="flex items-start gap-2"><span class="text-brand-accent font-bold">&#10003;</span> Making ethical, values-led decisions under pressure</li>
                    <li class="flex items-start gap-2"><span class="text-brand-accent font-bold">&#10003;</span> Developing others and building a coaching culture</li>
                  </ul>
                </div>
              </div>
            </div>

            <!-- 4 Pillars of Coaching Philosophy -->
            <div class="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
              <h3 class="text-xl font-bold text-slate-900 dark:text-white">Coaching & Advisory Philosophy</h3>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div class="p-5 rounded-xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div class="text-brand-accent font-extrabold text-lg mb-1">01. Strategic Clarity</div>
                  <h4 class="font-bold text-slate-800 dark:text-slate-200 text-sm mb-1">C-Suite Focus</h4>
                  <p class="text-xs text-slate-600 dark:text-slate-400">Stripping away corporate clutter to zero in on the 20% of levers that produce 80% of enterprise momentum.</p>
                </div>
                <div class="p-5 rounded-xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div class="text-brand-accent font-extrabold text-lg mb-1">02. Execution Discipline</div>
                  <h4 class="font-bold text-slate-800 dark:text-slate-200 text-sm mb-1">PMO Governance</h4>
                  <p class="text-xs text-slate-600 dark:text-slate-400">Instilling ironclad project accountability so deadlines are honored and resource waste is eradicated.</p>
                </div>
                <div class="p-5 rounded-xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div class="text-brand-accent font-extrabold text-lg mb-1">03. Psychological Safety</div>
                  <h4 class="font-bold text-slate-800 dark:text-slate-200 text-sm mb-1">Fearless Innovation</h4>
                  <p class="text-xs text-slate-600 dark:text-slate-400">Cultivating an environment where teams speak truth to power and solve roadblocks collaboratively.</p>
                </div>
                <div class="p-5 rounded-xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div class="text-brand-accent font-extrabold text-lg mb-1">04. Sustained Mastery</div>
                  <h4 class="font-bold text-slate-800 dark:text-slate-200 text-sm mb-1">Continuous Evolution</h4>
                  <p class="text-xs text-slate-600 dark:text-slate-400">Embedding repeatable operational habits and coaching rituals that sustain performance long after the engagement concludes.</p>
                </div>
              </div>
            </div>

            <!-- Executive Quote Block -->
            <div class="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-slate-900 dark:to-brand-navy border-l-4 border-brand-accent p-6 rounded-r-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <blockquote class="italic text-slate-800 dark:text-slate-200 text-sm font-medium leading-relaxed">
                "Leadership is not a title; it is the courage to create clarity in ambiguity, instill belief in times of crisis, and build an environment where others rise to their highest potential."
              </blockquote>
              <div class="mt-3 text-xs font-bold text-brand-dark dark:text-brand-accent tracking-wide uppercase">
                &mdash; Mukhlesur Rahman, PMP, PgMP, PfMP, PCC, DTM
              </div>
            </div>

            <div class="flex gap-4 pt-4">
              <a routerLink="/services" class="px-6 py-3 rounded-xl bg-brand-dark dark:bg-slate-800 text-white font-semibold text-xs tracking-wider uppercase hover:bg-slate-800 dark:hover:bg-slate-700 transition">
                Explore Consulting Services
              </a>
              <a routerLink="/courses" class="px-6 py-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 font-semibold text-xs tracking-wider uppercase hover:bg-slate-200 dark:hover:bg-slate-700 transition">
                View Courses & Workshops
              </a>
            </div>

          </div>

        </div>
      </div>
    </section>
  `
})
export class AboutMmrComponent implements OnInit {
  profile: any = null;

  constructor(private api: ApiService, private seo: SeoService) {}

  ngOnInit(): void {
    this.seo.updateMeta({
      title: 'Mohammad Mukhlesur Rahman, PCC | Executive Coach & Founder of MMR Rise',
      description: 'Coach Profile of Mohammad Mukhlesur Rahman (ICF PCC, PMP, PgMP, PfMP, CPOA, DTM) — 1,000+ coaching hours and 20+ years of leadership across NEC Corporation and Banglalink.',
      url: 'https://mmrrise.com/about-mmr'
    });
    this.api.getProfile().subscribe({
      next: (data) => this.profile = data,
      error: (err) => console.error(err)
    });
  }
}
