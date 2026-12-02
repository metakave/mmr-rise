import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService, ServiceItem, CourseItem, MediaItem } from '../../services/api.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <!-- HERO SECTION -->
    <section class="relative bg-white dark:bg-gradient-to-b dark:from-brand-dark dark:via-brand-navy dark:to-brand-dark text-slate-900 dark:text-white overflow-hidden py-20 lg:py-28 border-b border-slate-200 dark:border-slate-800 transition-colors duration-200">
      <!-- Background Luxury Glow Elements (Azure Blue & Solar Amber from Logo) -->
      <div class="absolute -top-40 -right-40 w-96 h-96 bg-brand-accent/15 dark:bg-brand-accent/20 rounded-full blur-3xl pointer-events-none"></div>
      <div class="absolute bottom-0 left-10 w-80 h-80 bg-brand-blue/15 dark:bg-brand-blue/25 rounded-full blur-3xl pointer-events-none"></div>
      
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          <!-- Hero Text -->
          <div class="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800/80 border border-slate-300 dark:border-brand-accent/40 text-xs font-semibold uppercase tracking-widest text-slate-800 dark:text-brand-accent">
              <span class="w-2 h-2 rounded-full bg-brand-accent animate-ping"></span>
              Executive Coaching | Training | Advisory | TechRise
            </div>

            <h1 class="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight text-slate-900 dark:text-white">
              Rise as a leader. <br>
              <span class="gold-gradient-text font-cinzel">Rise as an organization.</span>
            </h1>

            <p class="text-lg sm:text-xl text-slate-600 dark:text-slate-300 max-w-2xl font-light leading-relaxed">
              <strong class="text-brand-accent">MMR Rise</strong> helps leaders step up and organizations build leadership capability, through coaching, training and advisory work, and helps global technology take root in Bangladesh through <a routerLink="/techrise" class="text-brand-blue dark:text-brand-accent font-semibold hover:underline">TechRise</a>. Led by <strong class="text-slate-900 dark:text-white font-medium">Mohammad Mukhlesur Rahman, ICF PCC</strong>, with 20+ years of leadership in telecom and technology.
            </p>

            <!-- Action Buttons -->
            <div class="pt-4 flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <a routerLink="/booking"
                 class="px-8 py-4 rounded-xl text-sm font-bold uppercase tracking-wider bg-gradient-to-r from-brand-accent to-brand-accentLight text-brand-dark shadow-gold-glow hover:brightness-110 transition active:scale-95 text-center">
                Book a 20-Minute Clarity Call
              </a>
              <a routerLink="/services"
                 class="px-8 py-4 rounded-xl text-sm font-semibold tracking-wide bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-700/80 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-700 transition active:scale-95 text-center">
                Explore Services
              </a>
            </div>

            <!-- Badges -->
            <div class="pt-6 border-t border-slate-200 dark:border-slate-800/80 flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400 justify-center lg:justify-start">
              <span class="flex items-center gap-1.5"><span class="text-brand-accent">✓</span> ICF Certified Executive Coaching</span>
              <span class="flex items-center gap-1.5"><span class="text-brand-accent">✓</span> PMI PMP, PgMP & PfMP Certified</span>
              <span class="flex items-center gap-1.5"><span class="text-brand-accent">✓</span> 20+ Years Corporate Leadership</span>
            </div>
          </div>

          <!-- Hero Executive Visual Card -->
          <div class="lg:col-span-5 flex justify-center">
            <div class="relative w-full max-w-md">
              <div class="absolute -inset-1.5 rounded-3xl bg-gradient-to-r from-brand-blue via-brand-accentLight to-brand-accent opacity-30 dark:opacity-40 blur-lg"></div>
              
              <div class="relative bg-white dark:bg-gradient-to-b dark:from-slate-900 dark:to-brand-dark border border-slate-200 dark:border-slate-700/80 rounded-2xl p-6 sm:p-8 shadow-2xl">
                <!-- Mukhlesur Rahman Executive Portrait Card -->
                <div class="relative mx-auto w-40 h-40 rounded-2xl overflow-hidden border-2 border-brand-accent/70 shadow-xl mb-6 bg-slate-100 dark:bg-slate-900 group">
                  <img src="mukhlasur-rahaman.jpg" alt="Mukhlesur Rahman" class="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105">
                  <div class="absolute bottom-0 inset-x-0 bg-brand-accent text-brand-dark text-[9px] font-extrabold text-center py-0.5 uppercase tracking-wider shadow">
                    MMR RISE ADVISORY
                  </div>
                </div>

                <div class="text-center space-y-1 mb-6">
                  <h3 class="text-2xl font-bold text-slate-900 dark:text-white font-cinzel">Mukhlesur Rahman</h3>
                  <p class="text-xs text-brand-accent font-medium tracking-wide">PMP, PgMP, PfMP, PCC, DTM</p>
                  <p class="text-xs text-slate-500 dark:text-slate-400">Executive Coach | Trainer | Strategic Advisor</p>
                </div>

                <!-- Credential highlights -->
                <div class="space-y-3 bg-slate-50 dark:bg-brand-navy/60 p-4 rounded-xl border border-slate-200 dark:border-slate-800 text-xs">
                  <div class="flex items-center justify-between py-1 border-b border-slate-200 dark:border-slate-800/80">
                    <span class="text-slate-500 dark:text-slate-400">Corporate Track</span>
                    <span class="text-slate-900 dark:text-white font-semibold">20+ Years Leadership</span>
                  </div>
                  <div class="flex items-center justify-between py-1 border-b border-slate-200 dark:border-slate-800/80">
                    <span class="text-slate-500 dark:text-slate-400">P&L Accountability</span>
                    <span class="text-slate-900 dark:text-white font-semibold">~US$40M NEC Corp & Banglalink</span>
                  </div>
                  <div class="flex items-center justify-between py-1">
                    <span class="text-slate-500 dark:text-slate-400">Coaching Hours</span>
                    <span class="text-brand-accent font-semibold">1,000+ Mentoring Hours</span>
                  </div>
                </div>

                <div class="mt-6 text-center">
                  <a routerLink="/about-mmr" class="text-xs text-brand-accent hover:underline font-semibold inline-flex items-center gap-1">
                    View Full Executive Bio & Credentials &rarr;
                  </a>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>

    <!-- KEY STATS COUNTER BAR -->
    <section class="bg-white dark:bg-brand-navy border-b border-slate-200 dark:border-slate-800 py-10 transition-colors duration-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid grid-cols-2 md:grid-cols-4 gap-8 text-center divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-slate-800">
          <div class="p-2">
            <div class="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white font-cinzel">1,000+</div>
            <div class="text-xs sm:text-sm text-brand-accent font-medium mt-1">Mentoring & Training Hours</div>
          </div>
          <div class="p-2">
            <div class="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white font-cinzel">20+</div>
            <div class="text-xs sm:text-sm text-brand-accent font-medium mt-1">Years Corporate Leadership</div>
          </div>
          <div class="p-2">
            <div class="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white font-cinzel">~$40M</div>
            <div class="text-xs sm:text-sm text-brand-accent font-medium mt-1">P&L Business Managed</div>
          </div>
          <div class="p-2">
            <div class="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white font-cinzel">99.5%</div>
            <div class="text-xs sm:text-sm text-brand-accent font-medium mt-1">Client Recommendation Rate</div>
          </div>
        </div>
      </div>
    </section>

    <!-- FOUR WAYS WE HELP + WHY MMR RISE -->
    <section class="py-16 bg-slate-50 dark:bg-brand-dark border-b border-slate-200 dark:border-slate-800 transition-colors duration-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        <div>
          <div class="text-center max-w-2xl mx-auto mb-10 space-y-2">
            <span class="text-xs font-bold uppercase tracking-widest text-brand-accent">Four Integrated Service Lines</span>
            <h2 class="text-3xl font-extrabold font-cinzel text-slate-900 dark:text-white">Four Ways We Help</h2>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div class="bg-white dark:bg-slate-900/90 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between shadow-sm">
              <div class="space-y-2">
                <h3 class="text-lg font-bold font-cinzel text-slate-900 dark:text-white">Executive Coaching</h3>
                <p class="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">Confidential, ICF-standard coaching for CXOs, senior leaders and leaders in transition.</p>
              </div>
              <a routerLink="/booking" class="mt-5 inline-block text-xs font-bold text-brand-accent hover:underline uppercase tracking-wider">Book a Clarity Call &rarr;</a>
            </div>
            <div class="bg-white dark:bg-slate-900/90 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between shadow-sm">
              <div class="space-y-2">
                <h3 class="text-lg font-bold font-cinzel text-slate-900 dark:text-white">Corporate Training</h3>
                <p class="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">24 practical programmes in leadership, execution, thinking, stakeholder and communication skills, tailored after a needs diagnostic.</p>
              </div>
              <a routerLink="/contact" [queryParams]="{ interest: 'Training' }" class="mt-5 inline-block text-xs font-bold text-brand-accent hover:underline uppercase tracking-wider">Request a proposal &rarr;</a>
            </div>
            <div class="bg-white dark:bg-slate-900/90 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between shadow-sm">
              <div class="space-y-2">
                <h3 class="text-lg font-bold font-cinzel text-slate-900 dark:text-white">Advisory</h3>
                <p class="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">Senior advice on strategy, organization design, regulatory and stakeholder matters, enterprise sales and customer service.</p>
              </div>
              <a routerLink="/contact" [queryParams]="{ interest: 'Advisory' }" class="mt-5 inline-block text-xs font-bold text-brand-accent hover:underline uppercase tracking-wider">Start a conversation &rarr;</a>
            </div>
            <div class="bg-white dark:bg-slate-900/90 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between shadow-sm">
              <div class="space-y-2">
                <h3 class="text-lg font-bold font-cinzel text-slate-900 dark:text-white">TechRise</h3>
                <p class="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">Technology localization and market access: helping technology providers fit Bangladesh's customers, partners and policy.</p>
              </div>
              <a routerLink="/techrise" class="mt-5 inline-block text-xs font-bold text-brand-accent hover:underline uppercase tracking-wider">Partner with TechRise &rarr;</a>
            </div>
          </div>
        </div>

        <!-- Why MMR Rise -->
        <div class="bg-white dark:bg-slate-900/90 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 sm:p-10 shadow-executive">
          <h3 class="text-2xl font-extrabold font-cinzel text-slate-900 dark:text-white mb-6">Why MMR Rise</h3>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-sm">
            <div class="space-y-1">
              <div class="font-bold text-slate-900 dark:text-white">Coaching from inside the leadership room.</div>
              <p class="text-slate-600 dark:text-slate-400">1,000+ coaching hours, built on two decades of owning a P&amp;L, working in extended leadership teams and serving on boards.</p>
            </div>
            <div class="space-y-1">
              <div class="font-bold text-slate-900 dark:text-white">Training built on real practice.</div>
              <p class="text-slate-600 dark:text-slate-400">A third to half of every session is exercises and participants' own live cases, and everyone leaves with tools they use the next week. Delivered in English and Bangla.</p>
            </div>
            <div class="space-y-1">
              <div class="font-bold text-slate-900 dark:text-white">Advice from someone who has run the function.</div>
              <p class="text-slate-600 dark:text-slate-400">Country leadership, wholesale, regulatory affairs, corporate communications, sustainability and stakeholder relations, at NEC Corporation and Banglalink.</p>
            </div>
            <div class="space-y-1">
              <div class="font-bold text-slate-900 dark:text-white">A bridge between global technology and local markets.</div>
              <p class="text-slate-600 dark:text-slate-400">From pre-sales engineering to regulatory affairs, MMR knows how technology is sold, licensed and adopted in Bangladesh.</p>
            </div>
            <div class="space-y-1">
              <div class="font-bold text-slate-900 dark:text-white">Confidential and measured.</div>
              <p class="text-slate-600 dark:text-slate-400">Coaching follows the ICF Code of Ethics; sponsors see progress on agreed goals, never session content. Training is checked with pre- and post-assessments.</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- CORE CONSULTING SERVICES OVERVIEW -->
    <section class="py-20 bg-white dark:bg-brand-dark transition-colors duration-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <span class="text-xs font-bold uppercase tracking-widest text-brand-blue bg-blue-50 dark:bg-brand-blue/10 px-3 py-1 rounded-full border border-blue-200 dark:border-brand-blue/30">
            Three Integrated Service Lines &bull; MMR Rise
          </span>
          <h2 class="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight font-cinzel">
            Coaching, Training & Strategic Consulting
          </h2>
          <p class="text-slate-600 dark:text-slate-300 text-base leading-relaxed">
            Partnering with CXOs, rising managers, and HR leaders to build leadership that performs and earns trust. Grounded in two decades of corporate leadership across telecom, technology, and governance.
          </p>
        </div>

        <!-- 5 Services Cards -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <div *ngFor="let s of services"
               class="bg-white dark:bg-slate-900/90 rounded-2xl p-7 border border-slate-200 dark:border-slate-800 shadow-executive hover:shadow-xl hover:border-brand-accent dark:hover:border-brand-accent transition duration-300 flex flex-col justify-between group">
            <div>
              <div class="flex items-center justify-between mb-4">
                <span class="text-xs font-semibold px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 group-hover:bg-amber-50 group-hover:text-amber-800 transition">
                  {{ s.badge }}
                </span>
                <span class="text-xs text-slate-400 font-medium">{{ s.duration }}</span>
              </div>

              <h3 class="text-xl font-bold text-slate-900 dark:text-white group-hover:text-brand-blue transition mb-2">
                {{ s.title }}
              </h3>
              <p class="text-xs text-brand-blue font-medium mb-3">
                {{ s.subtitle }}
              </p>
              <p class="text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3 mb-6">
                {{ s.description }}
              </p>

              <!-- Deliverable bullets preview -->
              <div class="space-y-2 border-t border-slate-100 dark:border-slate-800 pt-4 mb-6">
                <div *ngFor="let d of s.deliverables.slice(0, 3)" class="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300">
                  <span class="text-brand-accent font-bold mt-0.5">&#10003;</span>
                  <span>{{ d }}</span>
                </div>
              </div>
            </div>

            <div class="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <a [routerLink]="['/services']" [fragment]="s.id" class="text-xs font-bold text-slate-900 dark:text-slate-200 hover:text-brand-blue flex items-center gap-1">
                View Full Delivery Scope &rarr;
              </a>
              <a routerLink="/booking" class="text-xs px-3 py-1.5 rounded-lg bg-brand-dark dark:bg-slate-800 text-white hover:bg-brand-blue transition font-medium">
                Book
              </a>
            </div>
          </div>
        </div>

        <div class="mt-12 text-center">
          <a routerLink="/services" class="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-brand-dark dark:bg-slate-800 text-white hover:bg-slate-800 dark:hover:bg-slate-700 font-semibold text-sm transition">
            Browse All Consulting Delivery Information & Frameworks &rarr;
          </a>
        </div>
      </div>
    </section>

    <!-- FEATURED COURSES SECTION (Online & Offline) -->
    <section class="py-20 bg-white dark:bg-brand-dark text-slate-900 dark:text-white border-t border-b border-slate-200 dark:border-slate-800 transition-colors duration-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex flex-col md:flex-row md:items-end justify-between mb-14">
          <div class="space-y-3 max-w-2xl">
            <span class="text-xs font-bold uppercase tracking-widest text-brand-accent bg-brand-accent/15 dark:bg-brand-accent/10 px-3 py-1 rounded-full border border-brand-accent/30">
              Capacity Building & Academy
            </span>
            <h2 class="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Course Sales: <span class="gold-gradient-text">Online & Offline Platforms</span>
            </h2>
            <p class="text-slate-600 dark:text-slate-400 text-sm">
              World-class cohorts, live interactive virtual labs, and in-person executive bootcamps led personally by Mukhlesur Rahman, PMP, PgMP, PfMP, PCC, DTM.
            </p>
          </div>
          <div class="mt-6 md:mt-0">
            <a routerLink="/courses" class="inline-flex items-center text-xs font-semibold text-brand-accent hover:underline">
              Explore All Courses & Upcoming Batches &rarr;
            </a>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <div *ngFor="let c of courses.slice(0, 3)"
               class="bg-white dark:bg-gradient-to-b dark:from-slate-900 dark:to-brand-navy rounded-2xl p-7 border border-slate-200 dark:border-slate-700/80 shadow-md dark:shadow-2xl flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between text-xs mb-3">
                <span class="px-2.5 py-1 rounded-full bg-brand-accent/20 text-brand-accent font-semibold">{{ c.category }}</span>
                <span class="text-slate-500 dark:text-slate-400">{{ c.deliveryMode }}</span>
              </div>

              <h3 class="text-xl font-bold text-slate-900 dark:text-white mb-2 leading-snug">{{ c.title }}</h3>
              <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-4 line-clamp-2">{{ c.shortDescription }}</p>

              <div class="space-y-1.5 text-xs text-slate-700 dark:text-slate-300 mb-6 bg-slate-50 dark:bg-slate-900/60 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                <div class="flex justify-between">
                  <span class="text-slate-500 dark:text-slate-400">Duration:</span>
                  <span class="text-slate-900 dark:text-white font-medium">{{ c.duration }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-slate-500 dark:text-slate-400">Format:</span>
                  <span class="text-brand-accent font-medium">{{ c.platform }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-slate-500 dark:text-slate-400">Upcoming Batch:</span>
                  <span class="text-slate-900 dark:text-white font-medium">{{ c.upcomingBatch }}</span>
                </div>
              </div>
            </div>

            <div class="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <span class="text-xs text-slate-500 dark:text-slate-400 block">Investment</span>
                <span class="text-xl font-extrabold text-brand-accent font-cinzel">৳{{ c.price | number }}</span>
                <span class="text-xs line-through text-slate-400 dark:text-slate-500 ml-1">৳{{ c.originalPrice | number }}</span>
              </div>
              <a routerLink="/courses" class="px-4 py-2 rounded-lg bg-gradient-to-r from-brand-accent to-brand-accentLight text-brand-dark font-bold text-xs uppercase tracking-wider hover:brightness-110 transition">
                Enroll Now
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- KEYNOTE & SPEAKING SPOTLIGHT -->
    <section class="py-20 bg-white dark:bg-brand-dark transition-colors duration-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="bg-slate-50 dark:bg-gradient-to-r dark:from-brand-navy dark:via-slate-900 dark:to-brand-navy rounded-3xl p-8 sm:p-14 text-slate-900 dark:text-white border border-slate-200 dark:border-transparent shadow-xl relative overflow-hidden">
          <div class="max-w-2xl relative z-10 space-y-4">
            <span class="text-xs font-bold uppercase tracking-widest text-brand-accent bg-brand-accent/20 px-3 py-1 rounded-full border border-brand-accent/30">
              Keynote Speaker & Guest Engagements
            </span>
            <h2 class="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Electrify Your Next Corporate Summit or Annual Offsite
            </h2>
            <p class="text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
              Mukhlesur Rahman has delivered keynotes for leading industry forums, banking summits, TEDx events, and corporate leadership retreats across Bangladesh and the region.
            </p>
            <div class="pt-4 flex flex-wrap gap-4">
              <a routerLink="/speaking" class="px-6 py-3 rounded-xl bg-brand-accent text-brand-dark font-bold text-xs uppercase tracking-wider hover:brightness-110 transition">
                View Keynote Topics & Speaker Kit
              </a>
              <a routerLink="/media" class="px-6 py-3 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-white font-semibold text-xs tracking-wide hover:bg-slate-300 dark:hover:bg-slate-700 transition">
                Watch Video Speeches & Podcasts
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- PAID BOOKING CALL TO ACTION -->
    <section class="py-16 bg-white dark:bg-brand-navy border-t border-slate-200 dark:border-slate-800 transition-colors duration-200">
      <div class="max-w-4xl mx-auto px-4 text-center space-y-5">
        <h2 class="text-3xl font-extrabold text-slate-900 dark:text-white">
          Ready to Elevate Your Leadership or Transform Your PMO?
        </h2>
        <p class="text-slate-600 dark:text-slate-300 text-base leading-relaxed">
          Schedule a direct 1-on-1 Discovery Conversation or an Executive Coaching session with Mukhlesur Rahman today. Select your preferred date and time on our online calendar.
        </p>
        <div class="pt-2">
          <a routerLink="/booking" class="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-brand-accent to-brand-accentLight text-brand-dark font-bold text-sm uppercase tracking-wider shadow-gold-glow hover:brightness-110 hover:scale-105 transition duration-200">
            <span>📅 Go To Paid Booking Calendar</span>
          </a>
        </div>
      </div>
    </section>
  `
})
export class HomeComponent implements OnInit {
  services: ServiceItem[] = [];
  courses: CourseItem[] = [];

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.api.getServices().subscribe({
      next: (data) => this.services = data,
      error: (err) => console.error(err)
    });

    this.api.getCourses().subscribe({
      next: (data) => this.courses = data,
      error: (err) => console.error(err)
    });
  }
}

