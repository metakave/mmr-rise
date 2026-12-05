import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService, CourseItem } from '../../services/api.service';
import { SeoService } from '../../services/seo.service';

@Component({
  selector: 'app-course-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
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
                Enroll Now
              </button>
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

    <div *ngIf="showEnroll" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div class="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 dark:border-slate-800 relative text-slate-900 dark:text-white" (click)="$event.stopPropagation()">
        <button type="button" (click)="closeEnrollModal()" class="absolute top-5 right-5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-1">
          <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
        </button>

        <div *ngIf="!enrollmentSuccess && course">
          <div class="mb-5">
            <span class="text-xs font-bold uppercase tracking-wider text-brand-accent bg-amber-50 dark:bg-amber-900/30 px-2.5 py-1 rounded">Course Enrollment</span>
            <h3 class="text-xl font-bold font-cinzel text-slate-900 dark:text-white mt-2">{{ course.title }}</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-1" *ngIf="showCoursePrice(course)">
              Tuition Fee:
              <strong class="text-brand-accent font-bold" *ngIf="course.showFree">FREE</strong>
              <strong class="text-brand-accent font-bold" *ngIf="!course.showFree">৳{{ displayCoursePrice(course) | number }} {{ course.currency || 'BDT' }}</strong>
            </p>
          </div>

          <form (ngSubmit)="submitEnrollment()" class="space-y-4 text-xs">
            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Full Name *</label>
              <input type="text" [(ngModel)]="enrollForm.studentName" name="studentName" required
                     class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-accent text-sm">
            </div>
            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Email Address *</label>
              <input type="email" [(ngModel)]="enrollForm.email" name="email" required
                     class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-accent text-sm">
            </div>
            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Phone / WhatsApp Number *</label>
              <input type="tel" [(ngModel)]="enrollForm.phone" name="phone" required
                     class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-accent text-sm">
            </div>
            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Special Notes / Organizational Sponsorship</label>
              <textarea rows="2" [(ngModel)]="enrollForm.notes" name="notes"
                        class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-accent text-sm"></textarea>
            </div>
            <button type="submit" [disabled]="enrolling"
                    class="w-full py-3.5 rounded-xl bg-gradient-to-r from-brand-accent to-brand-accentLight text-brand-dark font-extrabold text-xs uppercase tracking-wider hover:brightness-110 shadow-gold-glow transition">
              <span *ngIf="!enrolling">Confirm Registration & Reserve Seat →</span>
              <span *ngIf="enrolling">Processing Registration...</span>
            </button>
          </form>
        </div>

        <div *ngIf="enrollmentSuccess && course" class="text-center py-6 space-y-4">
          <div class="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center text-3xl mx-auto">✓</div>
          <h4 class="text-xl font-bold font-cinzel text-slate-900 dark:text-white">Seat Reserved Successfully!</h4>
          <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed max-w-sm mx-auto">
            Thank you for enrolling in <strong>{{ course.title }}</strong>. Our admissions team will email onboarding instructions to <strong>{{ enrollForm.email }}</strong>.
          </p>
          <button type="button" (click)="closeEnrollModal()" class="px-6 py-2.5 bg-brand-dark dark:bg-slate-800 text-white rounded-xl text-xs font-bold">Close Window</button>
        </div>
      </div>
    </div>
  `
})
export class CourseDetailComponent implements OnInit {
  course: CourseItem | null = null;
  missing = false;
  showEnroll = false;
  enrolling = false;
  enrollmentSuccess = false;
  private youtubeCache = new Map<string, SafeResourceUrl | null>();

  enrollForm = {
    studentName: '',
    email: '',
    phone: '',
    notes: ''
  };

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
    this.enrollmentSuccess = false;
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
    const key = String(course.youtubeUrl).trim();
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
    this.enrollmentSuccess = false;
  }

  closeEnrollModal(): void {
    this.showEnroll = false;
    this.enrollForm = { studentName: '', email: '', phone: '', notes: '' };
  }

  submitEnrollment(): void {
    if (!this.course) return;
    if (!this.enrollForm.studentName || !this.enrollForm.email || !this.enrollForm.phone) {
      alert('Please fill out name, email, and phone.');
      return;
    }
    this.enrolling = true;
    this.api.enrollCourse({
      courseId: this.course.id,
      studentName: this.enrollForm.studentName,
      email: this.enrollForm.email,
      phone: this.enrollForm.phone,
      notes: this.enrollForm.notes,
      preferredFormat: this.course.deliveryMode
    }).subscribe({
      next: () => {
        this.enrolling = false;
        this.enrollmentSuccess = true;
      },
      error: () => {
        this.enrolling = false;
        alert('Enrollment error. Please reach out to contact@mmrrise.com.');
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
