import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { ApiService, ServiceItem, CourseItem, BlogPost } from '../../services/api.service';
import { SiteContentService } from '../../services/site-content.service';
import { CmsLinkComponent } from '../../components/cms-link/cms-link.component';
import { CmsBlocksComponent } from '../../components/cms-blocks/cms-blocks.component';
import { DateDisplayPipe } from '../../pipes/date-display.pipe';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, CmsLinkComponent, CmsBlocksComponent, DateDisplayPipe],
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
              {{ c.hero?.eyebrow || 'Executive Coaching | Training | Advisory | TechRise' }}
            </div>

            <h1 class="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight text-slate-900 dark:text-white">
              {{ c.hero?.title || 'Rise as a leader.' }} <br>
              <span class="gold-gradient-text font-cinzel">{{ c.hero?.highlight || 'Rise as an organization.' }}</span>
            </h1>

            <p class="text-lg sm:text-xl text-slate-600 dark:text-slate-300 max-w-2xl font-light leading-relaxed">
              {{ c.hero?.body || 'MMR Rise helps leaders step up and organizations build leadership capability, through coaching, training and advisory work, and helps global technology take root in Bangladesh through TechRise. Led by Mohammad Mukhlesur Rahman, ICF PCC, with 20+ years of leadership in telecom and technology.' }}
            </p>

            <div class="pt-4 flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <app-cms-link [path]="c.hero?.primaryButton?.path || '/booking'" [label]="c.hero?.primaryButton?.label || 'Book a 20-Minute Clarity Call'"
                 className="px-8 py-4 rounded-xl text-sm font-bold uppercase tracking-wider bg-gradient-to-r from-brand-accent to-brand-accentLight text-brand-dark shadow-gold-glow hover:brightness-110 transition active:scale-95 text-center"></app-cms-link>
              <app-cms-link [path]="c.hero?.secondaryButton?.path || '/services'" [label]="c.hero?.secondaryButton?.label || 'Explore Services'"
                 className="px-8 py-4 rounded-xl text-sm font-semibold tracking-wide bg-brand-blue hover:bg-brand-blueLight text-white transition active:scale-95 text-center shadow-blue-glow"></app-cms-link>
            </div>

            <div class="pt-6 border-t border-slate-200 dark:border-slate-800/80 flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400 justify-center lg:justify-start">
              <span *ngFor="let badge of c.hero?.badges || defaultBadges" class="flex items-center gap-1.5"><span class="text-brand-accent">✓</span> {{ badge }}</span>
            </div>
          </div>

          <!-- Hero Executive Visual Card -->
          <div class="lg:col-span-5 flex justify-center">
            <div class="relative w-full max-w-md">
              <div class="absolute -inset-1.5 rounded-3xl bg-gradient-to-r from-brand-blue via-brand-accentLight to-brand-accent opacity-30 dark:opacity-40 blur-lg"></div>
              
              <div class="relative bg-white dark:bg-gradient-to-b dark:from-slate-900 dark:to-brand-dark border border-slate-200 dark:border-slate-700/80 rounded-2xl p-6 sm:p-8 shadow-2xl">
                <!-- Mukhlesur Rahman Executive Portrait Card -->
                <div class="relative mx-auto w-40 h-40 rounded-2xl overflow-hidden border-2 border-brand-accent/70 shadow-xl mb-6 bg-slate-100 dark:bg-slate-900 group">
                  <img [src]="c.hero?.portrait || 'mukhlasur-rahaman.jpg'" [alt]="c.hero?.portraitAlt || 'Mukhlesur Rahman'" class="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105">
                  <div class="absolute bottom-0 inset-x-0 bg-brand-accent text-brand-dark text-[9px] font-extrabold text-center py-0.5 uppercase tracking-wider shadow">
                    {{ c.hero?.portraitBadge || 'MMR RISE ADVISORY' }}
                  </div>
                </div>

                <div class="text-center space-y-1 mb-6">
                  <h3 class="text-2xl font-bold text-slate-900 dark:text-white font-cinzel">{{ c.hero?.name || 'Mukhlesur Rahman' }}</h3>
                  <p class="text-xs text-brand-accent font-medium tracking-wide">{{ c.hero?.credentials || 'PMP, PgMP, PfMP, PCC, DTM' }}</p>
                  <p class="text-xs text-slate-500 dark:text-slate-400">{{ c.hero?.role || 'Executive Coach | Trainer | Strategic Advisor' }}</p>
                </div>

                <div class="space-y-3 bg-slate-50 dark:bg-brand-navy/60 p-4 rounded-xl border border-slate-200 dark:border-slate-800 text-xs">
                  <div *ngFor="let item of c.hero?.highlights || defaultHighlights; let last = last" class="flex items-center justify-between py-1" [ngClass]="last ? '' : 'border-b border-slate-200 dark:border-slate-800/80'">
                    <span class="text-slate-500 dark:text-slate-400">{{ item.label }}</span>
                    <span class="text-slate-900 dark:text-white font-semibold">{{ item.value }}</span>
                  </div>
                </div>

                <div class="mt-6 text-center">
                  <app-cms-link [path]="c.hero?.bioLink?.path || '/about-mmr'" [label]="c.hero?.bioLink?.label || 'View Full Executive Bio & Credentials →'"
                    className="text-xs text-brand-accent hover:underline font-semibold inline-flex items-center gap-1"></app-cms-link>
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
          <div *ngFor="let stat of c.stats || defaultStats" class="p-2">
            <div class="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white font-cinzel">{{ stat.value }}</div>
            <div class="text-xs sm:text-sm text-brand-accent font-medium mt-1">{{ stat.label }}</div>
          </div>
        </div>
      </div>
    </section>

    <!-- FOUR WAYS WE HELP + WHY MMR RISE -->
    <section class="py-16 bg-slate-50 dark:bg-brand-dark border-b border-slate-200 dark:border-slate-800 transition-colors duration-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        <div>
          <div class="text-center max-w-2xl mx-auto mb-10 space-y-2">
            <span class="text-xs font-bold uppercase tracking-widest text-brand-accent">{{ c.ways?.eyebrow || 'Four Integrated Service Lines' }}</span>
            <h2 class="text-3xl font-extrabold font-cinzel text-slate-900 dark:text-white">{{ c.ways?.title || 'Four Ways We Help' }}</h2>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div *ngFor="let way of c.ways?.items || defaultWays" class="bg-white dark:bg-slate-900/90 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between shadow-sm">
              <div class="space-y-2">
                <h3 class="text-lg font-bold font-cinzel text-slate-900 dark:text-white">{{ way.title }}</h3>
                <p class="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{{ way.text }}</p>
              </div>
              <app-cms-link [path]="way.button?.path || '/contact'" [label]="way.button?.label || 'Learn more'"
                className="mt-5 inline-block text-xs font-bold text-brand-accent hover:underline uppercase tracking-wider"></app-cms-link>
            </div>
          </div>
        </div>

        <!-- Why MMR Rise -->
        <div class="bg-white dark:bg-slate-900/90 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 sm:p-10 shadow-executive">
          <h3 class="text-2xl font-extrabold font-cinzel text-slate-900 dark:text-white mb-6">{{ c.why?.title || 'Why MMR Rise' }}</h3>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-sm">
            <div *ngFor="let item of c.why?.items || defaultWhy" class="space-y-1">
              <div class="font-bold text-slate-900 dark:text-white">{{ item.title }}</div>
              <p class="text-slate-600 dark:text-slate-400">{{ item.text }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- CORE CONSULTING SERVICES OVERVIEW -->
    <section class="py-20 bg-white dark:bg-brand-dark transition-colors duration-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="max-w-3xl space-y-4 mb-10">
          <span class="text-xs font-bold uppercase tracking-widest text-brand-blue bg-blue-50 dark:bg-brand-blue/10 px-3 py-1 rounded-full border border-blue-200 dark:border-brand-blue/30">
            {{ c.servicesSection?.eyebrow || 'Three Integrated Service Lines • MMR Rise' }}
          </span>
          <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
            <h2 class="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight font-cinzel">
              {{ c.servicesSection?.title || 'Coaching, Training & Strategic Consulting' }}
            </h2>
            <app-cms-link [path]="c.servicesSection?.browsePath || '/services'" [label]="c.servicesSection?.viewAllLabel || 'View All →'"
              className="text-xs font-bold uppercase tracking-wider text-brand-blue hover:text-brand-blueLight transition whitespace-nowrap"></app-cms-link>
          </div>
          <p class="text-slate-600 dark:text-slate-300 text-base leading-relaxed">
            {{ c.servicesSection?.intro || 'Partnering with CXOs, rising managers, and HR leaders to build leadership that performs and earns trust.' }}
          </p>
        </div>

        <div class="relative" (mouseenter)="pauseServicesAutoScroll()" (mouseleave)="resumeServicesAutoScroll()">
          <button type="button" (click)="scrollServices(-1)" aria-label="Previous services"
            class="absolute left-1 md:-left-4 top-1/2 z-20 w-10 h-10 md:w-11 md:h-11 -mt-5 md:-mt-[22px] rounded-full border border-slate-300 dark:border-slate-600 bg-white/95 dark:bg-slate-900/95 text-slate-700 dark:text-slate-200 hover:border-brand-blue hover:text-brand-blue transition flex items-center justify-center shadow-md">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7"/></svg>
          </button>
          <button type="button" (click)="scrollServices(1)" aria-label="Next services"
            class="absolute right-1 md:-right-4 top-1/2 z-20 w-10 h-10 md:w-11 md:h-11 -mt-5 md:-mt-[22px] rounded-full border border-slate-300 dark:border-slate-600 bg-white/95 dark:bg-slate-900/95 text-slate-700 dark:text-slate-200 hover:border-brand-blue hover:text-brand-blue transition flex items-center justify-center shadow-md">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"/></svg>
          </button>

          <div #servicesTrack class="flex gap-6 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-2 px-8 md:px-10 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div *ngFor="let s of services"
                 (click)="openService(s.id)"
                 class="service-card snap-start shrink-0 w-[min(100%,300px)] sm:w-[calc(50%-0.75rem)] lg:w-[calc((100%-3rem)/3)] bg-white dark:bg-slate-900/90 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-executive hover:shadow-xl hover:border-brand-accent dark:hover:border-brand-accent transition duration-300 flex flex-col justify-between group cursor-pointer">
              <div>
                <img *ngIf="serviceCardImage(s)" [src]="serviceCardImage(s)" [alt]="s.title" class="w-full h-40 object-cover">
                <div class="p-7 pb-0">
                <div class="flex flex-col items-start gap-2 mb-4">
                  <span class="inline-block text-xs font-semibold px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 group-hover:bg-amber-50 group-hover:text-amber-800 transition whitespace-nowrap">
                    {{ s.badge }}
                  </span>
                  <span class="text-xs text-slate-500 dark:text-slate-400 font-medium leading-snug">
                    {{ s.duration }}
                  </span>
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

                <div class="space-y-2 border-t border-slate-100 dark:border-slate-800 pt-4 mb-6">
                  <div *ngFor="let d of s.deliverables.slice(0, 3)" class="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300">
                    <span class="text-brand-accent font-bold mt-0.5">&#10003;</span>
                    <span>{{ d }}</span>
                  </div>
                </div>
                </div>
              </div>

              <div class="p-7 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                <a [routerLink]="['/services']" [fragment]="s.id" (click)="$event.stopPropagation()" class="text-xs font-bold text-slate-900 dark:text-slate-200 hover:text-brand-blue flex items-center gap-1">
                  {{ c.servicesSection?.viewLabel || 'View Full Delivery Scope →' }}
                </a>
                <span (click)="$event.stopPropagation()">
                  <app-cms-link [path]="c.servicesSection?.bookPath || '/booking'" [label]="c.servicesSection?.bookLabel || 'Book'"
                    className="text-xs px-3 py-1.5 rounded-lg bg-brand-dark dark:bg-slate-800 text-white hover:bg-brand-blue transition font-medium"></app-cms-link>
                </span>
              </div>
            </div>
          </div>
        </div>

        <div class="mt-12 text-center">
          <app-cms-link [path]="c.servicesSection?.browsePath || '/services'" [label]="c.servicesSection?.browseLabel || 'Browse All Consulting Delivery Information & Frameworks →'"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-brand-blue hover:bg-brand-blueLight text-white font-semibold text-sm transition shadow-blue-glow"></app-cms-link>
        </div>
      </div>
    </section>

    <!-- FEATURED COURSES SECTION (Online & Offline) -->
    <section class="py-20 bg-white dark:bg-brand-dark text-slate-900 dark:text-white border-t border-b border-slate-200 dark:border-slate-800 transition-colors duration-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex flex-col md:flex-row md:items-end justify-between mb-14">
          <div class="space-y-3 max-w-2xl">
            <span class="text-xs font-bold uppercase tracking-widest text-brand-accent bg-brand-accent/15 dark:bg-brand-accent/10 px-3 py-1 rounded-full border border-brand-accent/30">
              {{ c.coursesSection?.eyebrow || 'Capacity Building & Academy' }}
            </span>
            <h2 class="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {{ c.coursesSection?.title || 'Course Sales:' }} <span class="gold-gradient-text">{{ c.coursesSection?.highlight || 'Online & Offline Platforms' }}</span>
            </h2>
            <p class="text-slate-600 dark:text-slate-400 text-sm">
              {{ c.coursesSection?.intro || 'World-class cohorts, live interactive virtual labs, and in-person executive bootcamps led personally by Mukhlesur Rahman.' }}
            </p>
          </div>
          <div class="mt-6 md:mt-0">
            <app-cms-link [path]="c.coursesSection?.explorePath || '/courses'" [label]="c.coursesSection?.exploreLabel || 'Explore All Courses & Upcoming Batches →'"
              className="inline-flex items-center text-xs font-semibold text-brand-accent hover:underline"></app-cms-link>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <div *ngFor="let course of courses.slice(0, 3)"
               (click)="openCourse(course.id)"
               class="bg-white dark:bg-gradient-to-b dark:from-slate-900 dark:to-brand-navy rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700/80 shadow-md dark:shadow-2xl flex flex-col justify-between hover:border-brand-accent/70 transition cursor-pointer">
            <img *ngIf="courseCardImage(course)" [src]="courseCardImage(course)" [alt]="course.title" class="w-full h-40 object-cover">
            <div class="p-7 flex flex-col justify-between flex-1">
              <div>
                <div class="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 text-xs mb-3">
                  <span class="px-2.5 py-1 rounded-full bg-brand-accent/20 text-brand-accent font-semibold whitespace-nowrap shrink-0">{{ course.category }}</span>
                  <span class="text-slate-500 dark:text-slate-400 leading-snug">{{ course.deliveryMode }}</span>
                </div>

                <h3 class="text-xl font-bold text-slate-900 dark:text-white mb-2 leading-snug">{{ course.title }}</h3>
                <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-4 line-clamp-2">{{ course.shortDescription }}</p>

                <div class="space-y-1.5 text-xs text-slate-700 dark:text-slate-300 mb-6 bg-slate-50 dark:bg-slate-900/60 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                  <div class="flex justify-between">
                    <span class="text-slate-500 dark:text-slate-400">Duration:</span>
                    <span class="text-slate-900 dark:text-white font-medium">{{ course.duration }}</span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-slate-500 dark:text-slate-400">Format:</span>
                    <span class="text-brand-accent font-medium">{{ course.platform }}</span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-slate-500 dark:text-slate-400">Upcoming Batch:</span>
                    <span class="text-slate-900 dark:text-white font-medium">{{ course.upcomingBatch }}</span>
                  </div>
                </div>
              </div>

              <div class="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
                <div *ngIf="showCoursePrice(course)">
                  <span class="text-xs text-slate-500 dark:text-slate-400 block">Investment</span>
                  <span *ngIf="course.showFree" class="text-xl font-extrabold text-emerald-600 dark:text-emerald-400 font-cinzel">FREE</span>
                  <ng-container *ngIf="!course.showFree">
                    <span class="text-xl font-extrabold text-brand-accent font-cinzel">৳{{ displayCoursePrice(course) | number }}</span>
                    <span *ngIf="struckCoursePrice(course) as struck" class="text-xs line-through text-slate-400 dark:text-slate-500 ml-1">৳{{ struck | number }}</span>
                  </ng-container>
                </div>
                <div *ngIf="!showCoursePrice(course)"></div>
                <button type="button"
                  (click)="openCourseEnroll(course.id, $event)"
                  class="px-4 py-2 rounded-lg bg-gradient-to-r from-brand-accent to-brand-accentLight text-brand-dark font-bold text-xs uppercase tracking-wider hover:brightness-110 transition">
                  {{ c.coursesSection?.enrollLabel || 'Enroll Now' }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section *ngIf="blogs.length" class="py-20 bg-slate-50 dark:bg-brand-dark border-t border-slate-200 dark:border-slate-800">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div class="max-w-2xl space-y-3">
          <span class="text-xs font-bold uppercase tracking-widest text-brand-accent">{{ c.blogSection?.eyebrow || 'Notes from the practice' }}</span>
          <h2 class="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">{{ c.blogSection?.title || 'Latest from the blog' }}</h2>
          <p class="text-slate-600 dark:text-slate-300">{{ c.blogSection?.intro || 'Short pieces on leadership, coaching, and building organizations that people can trust.' }}</p>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
          <a *ngFor="let post of blogs" [routerLink]="['/blog', post.slug]" class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm hover:border-brand-accent transition">
            <img *ngIf="post.image" [src]="post.image" [alt]="post.title" class="w-full h-44 object-cover">
            <div class="p-6 space-y-2">
              <div class="text-xs font-semibold uppercase tracking-wider text-brand-accent">{{ post.date | dateDisplay }}</div>
              <h3 class="text-lg font-bold text-slate-900 dark:text-white">{{ post.title }}</h3>
              <p class="text-sm text-slate-600 dark:text-slate-300">{{ post.excerpt }}</p>
            </div>
          </a>
        </div>
        <a routerLink="/blog" class="inline-block text-sm font-bold text-brand-accent">{{ c.blogSection?.viewAllLabel || 'View all posts' }} →</a>
      </div>
    </section>

    <!-- KEYNOTE & SPEAKING SPOTLIGHT -->
    <section class="py-20 bg-white dark:bg-brand-dark transition-colors duration-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="bg-slate-50 dark:bg-gradient-to-r dark:from-brand-navy dark:via-slate-900 dark:to-brand-navy rounded-3xl p-8 sm:p-14 text-slate-900 dark:text-white border border-slate-200 dark:border-transparent shadow-xl relative overflow-hidden">
          <div class="max-w-2xl relative z-10 space-y-4">
            <span class="text-xs font-bold uppercase tracking-widest text-brand-accent bg-brand-accent/20 px-3 py-1 rounded-full border border-brand-accent/30">
              {{ c.speakingSection?.eyebrow || 'Keynote Speaker & Guest Engagements' }}
            </span>
            <h2 class="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {{ c.speakingSection?.title || 'Electrify Your Next Corporate Summit or Annual Offsite' }}
            </h2>
            <p class="text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
              {{ c.speakingSection?.text || 'Mukhlesur Rahman has delivered keynotes for leading industry forums, banking summits, TEDx events, and corporate leadership retreats.' }}
            </p>
            <div class="pt-4 flex flex-wrap gap-4">
              <app-cms-link [path]="c.speakingSection?.primaryButton?.path || '/speaking'" [label]="c.speakingSection?.primaryButton?.label || 'View Keynote Topics & Speaker Kit'"
                className="px-6 py-3 rounded-xl bg-brand-accent text-brand-dark font-bold text-xs uppercase tracking-wider hover:brightness-110 transition"></app-cms-link>
              <app-cms-link [path]="c.speakingSection?.secondaryButton?.path || '/media'" [label]="c.speakingSection?.secondaryButton?.label || 'Watch Video Speeches & Podcasts'"
                className="px-6 py-3 rounded-xl bg-brand-blue hover:bg-brand-blueLight text-white font-semibold text-xs tracking-wide transition shadow-blue-glow"></app-cms-link>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- PAID BOOKING CALL TO ACTION -->
    <section class="py-16 bg-white dark:bg-brand-navy border-t border-slate-200 dark:border-slate-800 transition-colors duration-200">
      <div class="max-w-4xl mx-auto px-4 text-center space-y-5">
        <h2 class="text-3xl font-extrabold text-slate-900 dark:text-white">
          {{ c.closing?.title || 'Ready to Elevate Your Leadership or Transform Your PMO?' }}
        </h2>
        <p class="text-slate-600 dark:text-slate-300 text-base leading-relaxed">
          {{ c.closing?.text || 'Schedule a direct 1-on-1 Discovery Conversation or an Executive Coaching session with Mukhlesur Rahman today.' }}
        </p>
        <div class="pt-2">
          <app-cms-link [path]="c.closing?.button?.path || '/booking'" [label]="c.closing?.button?.label || 'Go To Paid Booking Calendar'"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-brand-accent to-brand-accentLight text-brand-dark font-bold text-sm uppercase tracking-wider shadow-gold-glow hover:brightness-110 hover:scale-105 transition duration-200"></app-cms-link>
        </div>
      </div>
    </section>
    <app-cms-blocks [blocks]="c.extraBlocks"></app-cms-blocks>
  `
})
export class HomeComponent implements OnInit, OnDestroy {
  @ViewChild('servicesTrack') servicesTrack?: ElementRef<HTMLDivElement>;
  services: ServiceItem[] = [];
  courses: CourseItem[] = [];
  blogs: BlogPost[] = [];
  c: any = {};
  private servicesAutoTimer: ReturnType<typeof setInterval> | null = null;
  private servicesResumeTimer: ReturnType<typeof setTimeout> | null = null;
  defaultBadges = ['ICF Certified Executive Coaching', 'PMI PMP, PgMP & PfMP Certified', '20+ Years Corporate Leadership'];
  defaultHighlights = [
    { label: 'Corporate Track', value: '20+ Years Leadership' },
    { label: 'P&L Accountability', value: '~US$40M NEC Corp & Banglalink' },
    { label: 'Coaching Hours', value: '1,000+ Mentoring Hours' }
  ];
  defaultStats = [
    { value: '1,000+', label: 'Mentoring & Training Hours' },
    { value: '20+', label: 'Years Corporate Leadership' },
    { value: '~$40M', label: 'P&L Business Managed' },
    { value: '99.5%', label: 'Client Recommendation Rate' }
  ];
  defaultWays = [
    { title: 'Executive Coaching', text: 'Confidential, ICF-standard coaching for CXOs, senior leaders and leaders in transition.', button: { label: 'Book a Clarity Call →', path: '/booking' } },
    { title: 'Corporate Training', text: '24 practical programmes in leadership, execution, thinking, stakeholder and communication skills.', button: { label: 'Request a proposal →', path: '/contact?interest=Training' } },
    { title: 'Advisory', text: 'Senior advice on strategy, organization design, regulatory and stakeholder matters.', button: { label: 'Start a conversation →', path: '/contact?interest=Advisory' } },
    { title: 'TechRise', text: 'Technology localization and market access for Bangladesh.', button: { label: 'Partner with TechRise →', path: '/techrise' } }
  ];
  defaultWhy = [
    { title: 'Coaching from inside the leadership room.', text: '1,000+ coaching hours, built on two decades of owning a P&L.' },
    { title: 'Training built on real practice.', text: 'A third to half of every session is exercises and live work cases.' },
    { title: 'Advice from someone who has run the function.', text: 'Country leadership, wholesale, regulatory affairs, and stakeholder relations.' },
    { title: 'A bridge between global technology and local markets.', text: 'MMR knows how technology is sold, licensed and adopted in Bangladesh.' },
    { title: 'Confidential and measured.', text: 'Coaching follows the ICF Code of Ethics. Sponsors see progress, never session content.' }
  ];

  constructor(private api: ApiService, private site: SiteContentService, private router: Router) {}

  openService(id: string): void {
    this.router.navigate(['/services'], { fragment: id });
  }

  openCourse(id: string): void {
    this.router.navigate(['/courses', id]);
  }

  openCourseEnroll(id: string, event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.router.navigate(['/courses', id], { queryParams: { enroll: '1' } });
  }

  ngOnInit(): void {
    this.site.page('home').subscribe((page) => {
      if (page) this.c = page;
    });
    this.api.getServices().subscribe({
      next: (data) => {
        this.services = data;
        setTimeout(() => this.resumeServicesAutoScroll(), 50);
      },
      error: (err) => console.error(err)
    });

    this.api.getCourses().subscribe({
      next: (data) => this.courses = data,
      error: (err) => console.error(err)
    });
    this.api.getBlogs().subscribe((posts) => this.blogs = posts.slice(0, 3));
  }

  ngOnDestroy(): void {
    this.pauseServicesAutoScroll();
    if (this.servicesResumeTimer) clearTimeout(this.servicesResumeTimer);
  }

  serviceCardImage(service: ServiceItem): string {
    if (service?.useYoutubeThumbnail && service.youtubeThumbnail) return service.youtubeThumbnail;
    return service?.image || '';
  }

  courseCardImage(course: CourseItem): string {
    if (course?.useYoutubeThumbnail && course.youtubeThumbnail) return course.youtubeThumbnail;
    return course?.image || '';
  }

  showCoursePrice(course: CourseItem): boolean {
    return course.showPrice !== false || course.showFree === true;
  }

  displayCoursePrice(course: CourseItem): number {
    const discount = Math.max(0, Number(course.discountPrice) || 0);
    if (discount > 0) return discount;
    return Math.max(0, Number(course.price) || 0);
  }

  struckCoursePrice(course: CourseItem): number | null {
    const discount = Math.max(0, Number(course.discountPrice) || 0);
    const price = Math.max(0, Number(course.price) || 0);
    const original = Math.max(0, Number(course.originalPrice) || 0);
    if (discount > 0 && price > discount) return price;
    if (!discount && original > price && price > 0) return original;
    return null;
  }

  scrollServices(direction: number, fromAuto = false): void {
    const track = this.servicesTrack?.nativeElement;
    if (!track) return;
    const card = track.querySelector('.service-card') as HTMLElement | null;
    const step = card ? card.offsetWidth + 24 : Math.max(track.clientWidth * 0.8, 280);
    const maxScroll = track.scrollWidth - track.clientWidth;
    if (direction > 0 && track.scrollLeft >= maxScroll - 8) {
      track.scrollTo({ left: 0, behavior: 'smooth' });
    } else if (direction < 0 && track.scrollLeft <= 8) {
      track.scrollTo({ left: maxScroll, behavior: 'smooth' });
    } else {
      track.scrollBy({ left: direction * step, behavior: 'smooth' });
    }
    if (!fromAuto) {
      this.pauseServicesAutoScroll();
      if (this.servicesResumeTimer) clearTimeout(this.servicesResumeTimer);
      this.servicesResumeTimer = setTimeout(() => this.resumeServicesAutoScroll(), 8000);
    }
  }

  pauseServicesAutoScroll(): void {
    if (this.servicesAutoTimer) {
      clearInterval(this.servicesAutoTimer);
      this.servicesAutoTimer = null;
    }
  }

  resumeServicesAutoScroll(): void {
    this.pauseServicesAutoScroll();
    if (this.services.length < 2) return;
    this.servicesAutoTimer = setInterval(() => this.scrollServices(1, true), 4000);
  }
}

