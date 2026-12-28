import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService, CourseAccessResponse, CourseItem } from '../../services/api.service';
import { SeoService } from '../../services/seo.service';
import {
  CourseEnrollModalComponent,
  getLocalEnrollment
} from '../../components/course-enroll-modal/course-enroll-modal.component';

@Component({
  selector: 'app-course-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, CourseEnrollModalComponent],
  template: `
    <section class="bg-white dark:bg-brand-dark min-h-screen transition-colors duration-200" *ngIf="course">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-8">
        <a routerLink="/courses" class="inline-flex text-xs font-bold uppercase tracking-wider text-brand-accent hover:underline">
          ← All courses
        </a>

        <div class="bg-white dark:bg-slate-900/90 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-executive overflow-hidden">
          <div *ngIf="youtubeEmbed(course) as embed" class="relative w-full aspect-video bg-slate-900">
            <iframe [src]="embed" [title]="course.title + ' video'"
              class="absolute inset-0 w-full h-full border-0"
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerpolicy="strict-origin-when-cross-origin"
              allowfullscreen></iframe>
          </div>
          <img *ngIf="!youtubeEmbed(course) && courseCardImage(course)" [src]="courseCardImage(course)" [alt]="course.title" class="w-full h-56 sm:h-72 object-cover">

          <div class="p-6 sm:p-10 space-y-8">
            <div class="space-y-4">
              <div class="flex flex-wrap items-center gap-2">
                <span class="text-xs font-bold px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-900/30 text-brand-blue border border-blue-200 dark:border-blue-700/50">
                  {{ course.category }}
                </span>
                <span class="text-xs font-semibold px-2.5 py-1 rounded-full"
                      [ngClass]="(course.deliveryMode || '').includes('Offline') ? 'bg-amber-100 dark:bg-amber-900/40 text-amber-900 dark:text-amber-300' : 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-300'">
                  {{ course.deliveryMode }}
                </span>
                <span class="text-xs font-medium text-slate-500 dark:text-slate-400">Level: {{ course.level }}</span>
              </div>

              <h1 class="text-3xl sm:text-4xl font-extrabold font-cinzel text-slate-900 dark:text-white">{{ course.title }}</h1>
              <p class="text-sm text-slate-500 dark:text-slate-400">
                Instructor: <strong class="text-slate-800 dark:text-slate-200">{{ course.instructor }}</strong>
              </p>
              <p class="text-base text-slate-600 dark:text-slate-300 leading-relaxed">{{ course.shortDescription }}</p>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div class="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-4">
                <span class="text-slate-500 dark:text-slate-400 block mb-1">Duration</span>
                <strong class="text-slate-900 dark:text-white">{{ course.duration }}</strong>
              </div>
              <div class="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-4">
                <span class="text-slate-500 dark:text-slate-400 block mb-1">Format</span>
                <strong class="text-brand-blue">{{ course.platform }}</strong>
              </div>
              <div class="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-4">
                <span class="text-slate-500 dark:text-slate-400 block mb-1">Upcoming Batch</span>
                <strong class="text-slate-900 dark:text-white">{{ course.upcomingBatch }}</strong>
              </div>
            </div>

            <div class="space-y-3" *ngIf="course.features?.length">
              <h2 class="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">Curriculum Highlights</h2>
              <div class="space-y-2">
                <div *ngFor="let f of course.features" class="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700/60">
                  <span class="text-emerald-600 dark:text-emerald-400 font-bold">✓</span>
                  <span>{{ f }}</span>
                </div>
              </div>
            </div>

            <div class="pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div *ngIf="showCoursePrice(course)">
                <span class="text-xs text-slate-500 dark:text-slate-400 block">Total Investment</span>
                <div class="flex items-baseline gap-2 flex-wrap">
                  <span *ngIf="course.showFree" class="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 font-cinzel">FREE</span>
                  <ng-container *ngIf="!course.showFree">
                    <span class="text-3xl font-extrabold text-slate-900 dark:text-white font-cinzel">৳{{ displayCoursePrice(course) | number }}</span>
                    <span *ngIf="struckCoursePrice(course) as struck" class="text-sm line-through text-slate-400 dark:text-slate-500">৳{{ struck | number }}</span>
                  </ng-container>
                </div>
              </div>
              <button type="button" (click)="openEnrollModal()"
                      class="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-brand-accent to-brand-accentLight text-brand-dark font-extrabold text-xs uppercase tracking-wider shadow-gold-glow hover:brightness-110 transition">
                {{ accessResult?.accessGranted ? 'Enroll Another Participant' : 'Enroll & Pay Manually' }}
              </button>
            </div>
          </div>
        </div>

        <!-- STUDENT COURSE ACCESS & APPROVAL STATUS PANEL -->
        <div class="bg-white dark:bg-slate-900/90 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-executive p-6 sm:p-8 space-y-5">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span class="text-[11px] font-bold uppercase tracking-wider text-brand-blue">Student Access &amp; Verification</span>
              <h2 class="text-xl font-bold font-cinzel text-slate-900 dark:text-white mt-0.5">Already Enrolled? Access Your Course</h2>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Enter your Email, Phone Number, or Enrollment ID to check your payment approval status and unlock course access.
              </p>
            </div>
          </div>

          <form (ngSubmit)="verifyAccess()" class="flex flex-col sm:flex-row gap-3">
            <input type="text" [(ngModel)]="accessIdentifier" name="accessIdentifier" required
                   placeholder="Email address, phone number, or Enrollment ID (e.g. ENR-...)"
                   class="flex-1 px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue">
            <button type="submit" [disabled]="checkingAccess"
                    class="px-6 py-3 rounded-xl bg-brand-blue hover:bg-brand-blueLight text-white font-bold text-xs uppercase tracking-wider transition shadow-blue-glow disabled:opacity-60">
              {{ checkingAccess ? 'Checking...' : 'Check Status / Unlock' }}
            </button>
          </form>

          <div *ngIf="accessError" class="p-3.5 rounded-xl bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs">
            {{ accessError }}
          </div>

          <!-- Not Found -->
          <div *ngIf="accessResult && !accessResult.found" class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300">
            {{ accessResult.message }}
          </div>

          <!-- Pending / Rejected (shown when user checks their status) -->
          <div *ngIf="accessResult && accessResult.found && !accessResult.accessGranted"
               class="rounded-2xl p-5 border space-y-3 text-xs"
               [ngClass]="accessResult.status === 'Rejected'
                 ? 'bg-red-50/70 dark:bg-red-950/30 border-red-200 dark:border-red-800'
                 : 'bg-amber-50/80 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800/60'">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <strong class="text-sm text-slate-900 dark:text-white">
                Hello {{ accessResult.enrollment?.studentName }}
              </strong>
              <span class="px-3 py-1 rounded-full font-bold text-[11px]"
                    [ngClass]="accessResult.status === 'Rejected'
                      ? 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300'
                      : 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300'">
                {{ accessResult.status }}
              </span>
            </div>
            <p class="text-slate-700 dark:text-slate-300 leading-relaxed">{{ accessResult.message }}</p>
            <div class="flex flex-wrap gap-x-5 gap-y-1 text-[11px] text-slate-600 dark:text-slate-400">
              <span><strong>ID:</strong> {{ accessResult.enrollment?.id }}</span>
              <span *ngIf="accessResult.enrollment?.paymentMethod"><strong>Method:</strong> {{ accessResult.enrollment?.paymentMethod }}</span>
              <span *ngIf="accessResult.enrollment?.transactionId"><strong>TrxID:</strong> {{ accessResult.enrollment?.transactionId }}</span>
              <span *ngIf="accessResult.enrollment?.amount"><strong>Amount:</strong> ৳{{ accessResult.enrollment?.amount | number }}</span>
            </div>
            <div class="flex flex-wrap gap-2 pt-1">
              <button type="button" (click)="verifyAccess(false, accessResult.enrollment?.id || accessIdentifier)"
                      class="px-4 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-white font-bold text-xs hover:border-brand-blue transition">
                Refresh Approval Status
              </button>
              <a *ngIf="accessResult.adminWhatsappUrl" [href]="accessResult.adminWhatsappUrl" target="_blank" rel="noopener"
                 class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition">
                Contact Admin on WhatsApp
              </a>
            </div>
          </div>

          <!-- APPROVED & UNLOCKED COURSE ACCESS -->
          <div *ngIf="accessResult && accessResult.accessGranted"
               class="rounded-2xl p-6 bg-emerald-50/80 dark:bg-emerald-950/25 border-2 border-emerald-300 dark:border-emerald-700 space-y-5">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-black text-lg">✓</div>
                <div>
                  <span class="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">Verified &amp; Approved Enrollment</span>
                  <h3 class="text-lg font-extrabold font-cinzel text-slate-900 dark:text-white">
                    Welcome, {{ accessResult.enrollment?.studentName }}! Your Course Access is Active
                  </h3>
                </div>
              </div>
              <span class="px-3 py-1 rounded-full bg-emerald-600 text-white text-[11px] font-bold">
                {{ accessResult.enrollment?.id }}
              </span>
            </div>

            <div *ngIf="accessVideoEmbed(accessResult.courseAccess?.accessVideoUrl) as privateEmbed" class="relative w-full aspect-video rounded-2xl overflow-hidden bg-slate-900 shadow-lg">
              <iframe [src]="privateEmbed" [title]="course.title + ' course video'"
                class="absolute inset-0 w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerpolicy="strict-origin-when-cross-origin"
                allowfullscreen></iframe>
            </div>

            <div *ngIf="accessResult.courseAccess?.accessInstructions"
                 class="bg-white dark:bg-slate-900/90 rounded-2xl p-4 border border-emerald-200 dark:border-emerald-800/60 text-sm text-slate-700 dark:text-slate-200 whitespace-pre-line leading-relaxed">
              {{ accessResult.courseAccess?.accessInstructions }}
            </div>

            <div class="flex flex-wrap items-center gap-3">
              <a *ngIf="accessResult.courseAccess?.accessUrl"
                 [href]="accessResult.courseAccess?.accessUrl"
                 target="_blank" rel="noopener"
                 class="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs uppercase tracking-wider shadow transition">
                Open Course Portal / Class Link &rarr;
              </a>
              <span class="text-xs text-slate-600 dark:text-slate-300">
                <strong>Batch:</strong> {{ accessResult.courseAccess?.upcomingBatch || course.upcomingBatch }} &bull;
                <strong>Platform:</strong> {{ accessResult.courseAccess?.platform || course.platform }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="bg-white dark:bg-brand-dark min-h-[50vh] py-20" *ngIf="missing">
      <div class="max-w-3xl mx-auto px-4 text-center space-y-4">
        <h1 class="text-3xl font-bold font-cinzel text-slate-900 dark:text-white">Course not found</h1>
        <p class="text-sm text-slate-600 dark:text-slate-400">This course is unavailable or unpublished.</p>
        <a routerLink="/courses" class="inline-flex px-6 py-3 rounded-xl bg-brand-accent text-brand-dark font-bold text-xs uppercase tracking-wider">Back to courses</a>
      </div>
    </section>

    <app-course-enroll-modal
      [course]="showEnroll ? course : null"
      (closed)="closeEnrollModal()"
      (enrolled)="onEnrolled($event)">
    </app-course-enroll-modal>
  `
})
export class CourseDetailComponent implements OnInit {
  course: CourseItem | null = null;
  missing = false;
  showEnroll = false;

  accessIdentifier = '';
  checkingAccess = false;
  accessError = '';
  accessResult: CourseAccessResponse | null = null;
  private activeLookupId = '';

  private youtubeCache = new Map<string, SafeResourceUrl | null>();

  constructor(
    private route: ActivatedRoute,
    private api: ApiService,
    private seo: SeoService,
    private sanitizer: DomSanitizer
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const id = params.get('id') || '';
      this.loadCourse(id);
    });
    this.route.queryParamMap.subscribe((params) => {
      if (params.get('enroll') === '1' && this.course) this.openEnrollModal();
    });
  }

  private loadCourse(id: string): void {
    this.course = null;
    this.missing = false;
    this.showEnroll = false;
    this.accessResult = null;
    this.accessError = '';
    this.accessIdentifier = '';
    this.activeLookupId = '';

    this.api.getCourseById(id).subscribe({
      next: (course) => {
        if (!course) {
          this.missing = true;
          return;
        }
        this.course = course;
        this.seo.updateMeta({
          title: `${course.title} | MMR Rise Courses`,
          description: course.shortDescription || course.title,
          url: `https://mmrrise.com/courses/${course.id}`
        });
        this.api.trackCourseView(course.id).subscribe((result) => {
          if (this.course && result?.views != null) this.course.views = result.views;
        });

        const saved = getLocalEnrollment(course.id);
        if (saved?.enrollmentId || saved?.email) {
          this.activeLookupId = saved.enrollmentId || saved.email;
          this.verifyAccess(true, this.activeLookupId);
        }

        if (this.route.snapshot.queryParamMap.get('enroll') === '1') {
          this.openEnrollModal();
        }
      },
      error: () => {
        this.missing = true;
      }
    });
  }

  courseCardImage(course: CourseItem): string {
    if (course?.useYoutubeThumbnail && course.youtubeThumbnail) return course.youtubeThumbnail;
    return course?.image || '';
  }

  showCoursePrice(course: CourseItem | null | undefined): boolean {
    if (!course) return false;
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

  youtubeEmbed(course: CourseItem): SafeResourceUrl | null {
    if (!course?.showYoutube || !course.youtubeUrl) return null;
    return this.accessVideoEmbed(course.youtubeUrl);
  }

  accessVideoEmbed(url?: string): SafeResourceUrl | null {
    const key = String(url || '').trim();
    if (!key) return null;
    if (this.youtubeCache.has(key)) return this.youtubeCache.get(key) || null;
    const id = this.extractYoutubeId(key);
    const safe = id
      ? this.sanitizer.bypassSecurityTrustResourceUrl(`https://www.youtube.com/embed/${id}`)
      : null;
    this.youtubeCache.set(key, safe);
    return safe;
  }

  openEnrollModal(): void {
    this.showEnroll = true;
  }

  closeEnrollModal(): void {
    this.showEnroll = false;
  }

  onEnrolled(res: any): void {
    const id = res?.enrollment?.id || res?.enrollment?.email || '';
    if (id) {
      this.activeLookupId = id;
      this.verifyAccess(true, id);
    }
  }

  verifyAccess(silent = false, overrideId?: string): void {
    if (!this.course) return;
    const id = (overrideId ?? this.accessIdentifier).trim() || this.activeLookupId.trim();
    if (!id) return;
    this.activeLookupId = id;
    if (!silent) {
      this.checkingAccess = true;
      this.accessError = '';
    }
    this.api.checkCourseAccess({ courseId: this.course.id, identifier: id }).subscribe({
      next: (res) => {
        this.checkingAccess = false;
        if (silent && !res?.found) {
          this.accessResult = null;
          return;
        }
        this.accessResult = res;
        // Keep the input box empty while Pending/Rejected; only auto-fill once Approved
        if (res?.accessGranted && !this.accessIdentifier.trim()) {
          this.accessIdentifier = id;
        }
      },
      error: (err) => {
        this.checkingAccess = false;
        if (!silent) {
          this.accessError = err?.error?.error || 'Could not verify course access right now.';
        }
      }
    });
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
}
