import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  ApiService,
  CourseItem,
  ManualPaymentMethod,
  ManualPaymentSettings
} from '../../services/api.service';

const STORAGE_KEY = 'mmr_course_enrollments';

export function saveLocalEnrollment(record: {
  courseId: string;
  enrollmentId: string;
  accessCode?: string;
  email: string;
  studentName: string;
  status: string;
}): void {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const map = raw ? JSON.parse(raw) : {};
    map[record.courseId] = record;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore storage restrictions
  }
}

export function getLocalEnrollment(courseId: string): {
  courseId: string;
  enrollmentId: string;
  accessCode?: string;
  email: string;
  studentName: string;
  status: string;
} | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const map = raw ? JSON.parse(raw) : {};
    return map?.[courseId] || null;
  } catch {
    return null;
  }
}

@Component({
  selector: 'app-course-enroll-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div *ngIf="course" class="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-sm animate-fadeIn" (click)="close()">
      <div class="bg-white dark:bg-slate-900 rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto p-6 sm:p-8 shadow-2xl border border-slate-200 dark:border-slate-800 relative text-slate-900 dark:text-white" (click)="$event.stopPropagation()">
        <button type="button" (click)="close()" aria-label="Close enrollment window"
                class="absolute top-5 right-5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition">
          <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
        </button>

        <!-- ENROLLMENT FORM -->
        <div *ngIf="!submittedResult">
          <div class="mb-5 pr-8">
            <span class="text-[11px] font-bold uppercase tracking-wider text-brand-accent bg-amber-50 dark:bg-amber-900/30 px-2.5 py-1 rounded-full border border-brand-accent/30">
              {{ requiresPayment ? 'Course Enrollment & Manual Payment' : 'Free Course Enrollment' }}
            </span>
            <h3 class="text-xl sm:text-2xl font-bold font-cinzel text-slate-900 dark:text-white mt-2.5 leading-snug">{{ course.title }}</h3>
            <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400 mt-1.5">
              <span>
                Course Fee:
                <strong *ngIf="!requiresPayment" class="text-emerald-600 dark:text-emerald-400 font-bold">FREE</strong>
                <strong *ngIf="requiresPayment" class="text-brand-accent font-bold text-sm">৳{{ courseFee | number }} {{ course.currency || 'BDT' }}</strong>
              </span>
              <span *ngIf="course.upcomingBatch">&bull; {{ course.upcomingBatch }}</span>
            </div>
          </div>

          <div *ngIf="errorMessage" class="mb-4 p-3.5 rounded-xl bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs font-medium">
            {{ errorMessage }}
          </div>

          <form (ngSubmit)="submit()" class="space-y-5 text-xs">
            <!-- Step 1: Student Details -->
            <div class="space-y-3">
              <div class="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                1. Your Information
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Full Name *</label>
                  <input type="text" [(ngModel)]="form.studentName" name="studentName" required
                         placeholder="e.g. Nusrat Jahan"
                         class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-accent text-sm">
                </div>
                <div>
                  <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Email Address *</label>
                  <input type="email" [(ngModel)]="form.email" name="email" required
                         placeholder="nusrat@company.com"
                         class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-accent text-sm">
                </div>
                <div>
                  <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Phone / WhatsApp Number *</label>
                  <input type="tel" [(ngModel)]="form.phone" name="phone" required
                         placeholder="+880 17XX-XXXXXX"
                         class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-accent text-sm">
                </div>
                <div>
                  <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Organization (optional)</label>
                  <input type="text" [(ngModel)]="form.organization" name="organization"
                         placeholder="Company / Individual"
                         class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-accent text-sm">
                </div>
              </div>
            </div>

            <!-- Step 2: Manual Payment Selection & CMS Dynamic Proof Fields -->
            <div *ngIf="requiresPayment && paymentSettings" class="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
              <div>
                <div class="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                  2. Select Payment Method *
                </div>
                <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  <button type="button"
                          *ngFor="let method of paymentSettings.methods"
                          (click)="selectMethod(method)"
                          class="p-3 rounded-2xl border-2 text-left transition flex flex-col gap-1"
                          [ngClass]="selectedMethod?.id === method.id
                            ? 'border-brand-accent bg-amber-50/70 dark:bg-brand-accent/10 shadow-sm'
                            : 'border-slate-200 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500 bg-white dark:bg-slate-800/60'">
                    <div class="flex items-center justify-between gap-2">
                      <span class="inline-flex items-center gap-1.5 font-extrabold text-sm text-slate-900 dark:text-white">
                        <span class="w-2.5 h-2.5 rounded-full shrink-0" [style.backgroundColor]="method.badgeColor || '#026EDF'"></span>
                        {{ method.name }}
                      </span>
                      <span *ngIf="selectedMethod?.id === method.id" class="text-brand-accent font-black text-xs">&#10003;</span>
                    </div>
                    <span class="text-[11px] text-slate-500 dark:text-slate-400 truncate">{{ method.accountType || 'Manual Payment' }}</span>
                  </button>
                </div>
              </div>

              <!-- Selected Payment Account Details -->
              <div *ngIf="selectedMethod" class="rounded-2xl p-4 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 space-y-2.5">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div class="flex items-center gap-2">
                    <span class="px-2.5 py-0.5 rounded-full text-white font-bold text-[11px]" [style.backgroundColor]="selectedMethod.badgeColor || '#026EDF'">
                      {{ selectedMethod.name }}
                    </span>
                    <span class="text-xs font-semibold text-slate-600 dark:text-slate-300">{{ selectedMethod.accountType }}</span>
                  </div>
                  <span class="text-xs font-bold text-slate-900 dark:text-white">
                    Payable: <span class="text-brand-accent">৳{{ courseFee | number }} {{ course.currency || 'BDT' }}</span>
                  </span>
                </div>

                <div *ngIf="selectedMethod.accountNumber" class="flex items-center justify-between gap-3 bg-white dark:bg-slate-900 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700">
                  <div>
                    <div class="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold">Send Money / Pay To</div>
                    <div class="text-base font-extrabold tracking-wide text-slate-900 dark:text-white select-all">{{ selectedMethod.accountNumber }}</div>
                  </div>
                  <button type="button" (click)="copyAccountNumber(selectedMethod.accountNumber)"
                          class="px-3 py-1.5 rounded-lg text-[11px] font-bold border border-slate-300 dark:border-slate-600 hover:border-brand-accent text-slate-700 dark:text-slate-200 transition">
                    {{ copiedAccount ? 'Copied ✓' : 'Copy Number' }}
                  </button>
                </div>

                <p *ngIf="selectedMethod.instructions" class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {{ selectedMethod.instructions }}
                </p>
              </div>

              <!-- Dynamic CMS Payment Fields -->
              <div *ngIf="paymentSettings.fields.length" class="space-y-3">
                <div class="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  3. Submit Payment Proof Details
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div *ngFor="let field of paymentSettings.fields" [ngClass]="field.type === 'textarea' ? 'sm:col-span-2' : ''">
                    <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      {{ field.label }} <span *ngIf="field.required" class="text-red-500">*</span>
                    </label>
                    <textarea *ngIf="field.type === 'textarea'" rows="2"
                              [(ngModel)]="paymentValues[field.id]" [name]="'pf_' + field.id" [required]="field.required"
                              [placeholder]="field.placeholder || ''"
                              class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-accent text-sm"></textarea>
                    <input *ngIf="field.type !== 'textarea'"
                           [type]="field.type || 'text'"
                           [(ngModel)]="paymentValues[field.id]" [name]="'pf_' + field.id" [required]="field.required"
                           [placeholder]="field.placeholder || ''"
                           class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-accent text-sm">
                  </div>
                </div>
              </div>
            </div>

            <!-- Notes -->
            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Additional Notes (optional)</label>
              <textarea rows="2" [(ngModel)]="form.notes" name="notes"
                        placeholder="Batch preference, company sponsorship, or questions..."
                        class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-accent text-sm"></textarea>
            </div>

            <div class="pt-1 space-y-2">
              <button type="submit" [disabled]="submitting"
                      class="w-full py-3.5 rounded-xl bg-gradient-to-r from-brand-accent to-brand-accentLight text-brand-dark font-extrabold text-xs uppercase tracking-wider hover:brightness-110 shadow-gold-glow transition disabled:opacity-60">
                <span *ngIf="!submitting && requiresPayment">Submit Payment &amp; Notify Admin on WhatsApp &rarr;</span>
                <span *ngIf="!submitting && !requiresPayment">Confirm Free Enrollment &rarr;</span>
                <span *ngIf="submitting">Submitting Enrollment...</span>
              </button>
              <p *ngIf="requiresPayment" class="text-[11px] text-center text-slate-500 dark:text-slate-400">
                Your submission is logged in MMR Rise CMS &amp; sent to our Admissions Admin on WhatsApp. Course access unlocks immediately once approved.
              </p>
            </div>
          </form>
        </div>

        <!-- SUCCESS & WHATSAPP CONFIRMATION -->
        <div *ngIf="submittedResult" class="py-3 space-y-5">
          <div class="text-center space-y-2.5">
            <div class="w-16 h-16 rounded-full flex items-center justify-center text-3xl mx-auto"
                 [ngClass]="submittedResult.enrollment?.accessGranted
                   ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400'
                   : 'bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400'">
              ✓
            </div>
            <h4 class="text-xl font-bold font-cinzel text-slate-900 dark:text-white">
              {{ submittedResult.enrollment?.accessGranted ? 'Enrollment Confirmed & Access Unlocked!' : 'Payment Proof Submitted!' }}
            </h4>
            <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed max-w-md mx-auto">
              {{ submittedResult.message }}
            </p>
          </div>

          <div class="rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-4 space-y-2 text-xs">
            <div class="flex justify-between gap-2">
              <span class="text-slate-500 dark:text-slate-400">Enrollment ID</span>
              <strong class="text-slate-900 dark:text-white select-all">{{ submittedResult.enrollment?.id }}</strong>
            </div>
            <div *ngIf="submittedResult.enrollment?.accessCode" class="flex justify-between gap-2">
              <span class="text-slate-500 dark:text-slate-400">Access Code</span>
              <strong class="text-brand-blue select-all">{{ submittedResult.enrollment?.accessCode }}</strong>
            </div>
            <div class="flex justify-between gap-2">
              <span class="text-slate-500 dark:text-slate-400">Course</span>
              <strong class="text-slate-900 dark:text-white text-right">{{ submittedResult.enrollment?.courseTitle }}</strong>
            </div>
            <div *ngIf="submittedResult.enrollment?.paymentMethod" class="flex justify-between gap-2">
              <span class="text-slate-500 dark:text-slate-400">Payment Method</span>
              <strong class="text-slate-900 dark:text-white">{{ submittedResult.enrollment?.paymentMethod }}</strong>
            </div>
            <div *ngIf="submittedResult.enrollment?.transactionId" class="flex justify-between gap-2">
              <span class="text-slate-500 dark:text-slate-400">Transaction ID</span>
              <strong class="text-slate-900 dark:text-white">{{ submittedResult.enrollment?.transactionId }}</strong>
            </div>
            <div class="flex justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-700">
              <span class="text-slate-500 dark:text-slate-400">Approval Status</span>
              <span class="px-2.5 py-0.5 rounded-full font-bold text-[11px]"
                    [ngClass]="submittedResult.enrollment?.accessGranted
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                      : 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'">
                {{ submittedResult.enrollment?.status }}
              </span>
            </div>
          </div>

          <div class="flex flex-col gap-2.5">
            <a *ngIf="submittedResult.adminWhatsappUrl"
               [href]="submittedResult.adminWhatsappUrl"
               target="_blank" rel="noopener"
               class="w-full py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider text-center transition flex items-center justify-center gap-2 shadow">
              <span>Send Payment Info to Admin WhatsApp ({{ submittedResult.adminWhatsappPhone }})</span>
            </a>

            <div class="flex flex-col sm:flex-row gap-2.5">
              <a [routerLink]="['/courses', course.id]" (click)="close()"
                 class="flex-1 py-2.5 px-4 rounded-xl bg-brand-blue hover:bg-brand-blueLight text-white font-bold text-xs text-center transition">
                Open Course Page &amp; Check Access
              </a>
              <button type="button" (click)="close()"
                      class="py-2.5 px-5 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-white font-bold text-xs transition hover:opacity-90">
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class CourseEnrollModalComponent implements OnChanges {
  @Input() course: CourseItem | null = null;
  @Output() closed = new EventEmitter<void>();
  @Output() enrolled = new EventEmitter<any>();

  paymentSettings: ManualPaymentSettings | null = null;
  selectedMethod: ManualPaymentMethod | null = null;
  paymentValues: Record<string, string> = {};
  copiedAccount = false;
  submitting = false;
  errorMessage = '';
  submittedResult: any = null;

  form = {
    studentName: '',
    email: '',
    phone: '',
    organization: '',
    notes: ''
  };

  constructor(private api: ApiService) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['course'] && this.course) {
      this.resetState();
      this.loadPaymentSettings();
    }
  }

  get courseFee(): number {
    if (!this.course || this.course.showFree) return 0;
    const discount = Math.max(0, Number(this.course.discountPrice) || 0);
    if (discount > 0) return discount;
    return Math.max(0, Number(this.course.price) || 0);
  }

  get requiresPayment(): boolean {
    return Boolean(
      this.courseFee > 0
      && this.paymentSettings?.enabled !== false
      && (this.paymentSettings?.methods?.length || 0) > 0
    );
  }

  private resetState(): void {
    this.errorMessage = '';
    this.submittedResult = null;
    this.submitting = false;
    this.copiedAccount = false;
    this.paymentValues = {};
    this.form = {
      studentName: '',
      email: '',
      phone: '',
      organization: '',
      notes: ''
    };
  }

  private loadPaymentSettings(): void {
    this.api.getPaymentSettings().subscribe((settings) => {
      this.paymentSettings = settings;
      this.selectedMethod = settings.methods?.[0] || null;
      this.initFieldDefaults();
    });
  }

  private initFieldDefaults(): void {
    if (!this.paymentSettings) return;
    const today = this.todayIsoBst();
    const values: Record<string, string> = {};
    for (const field of this.paymentSettings.fields || []) {
      if (field.prefillCoursePrice && this.courseFee > 0) {
        values[field.id] = String(this.courseFee);
      } else if (field.type === 'date') {
        values[field.id] = today;
      } else {
        values[field.id] = '';
      }
    }
    this.paymentValues = values;
  }

  private todayIsoBst(): string {
    const now = new Date();
    const bst = new Date(now.getTime() + (6 * 60 + now.getTimezoneOffset()) * 60000);
    return bst.toISOString().split('T')[0];
  }

  selectMethod(method: ManualPaymentMethod): void {
    this.selectedMethod = method;
    this.copiedAccount = false;
  }

  copyAccountNumber(num: string): void {
    if (!num) return;
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(num).then(() => {
        this.copiedAccount = true;
        setTimeout(() => (this.copiedAccount = false), 2000);
      }).catch(() => {});
    }
  }

  close(): void {
    this.closed.emit();
  }

  submit(): void {
    if (!this.course) return;
    this.errorMessage = '';

    if (!this.form.studentName.trim() || !this.form.email.trim() || !this.form.phone.trim()) {
      this.errorMessage = 'Please fill out your full name, email address, and phone number.';
      return;
    }

    if (this.requiresPayment) {
      if (!this.selectedMethod) {
        this.errorMessage = 'Please select a payment method.';
        return;
      }
      for (const field of this.paymentSettings?.fields || []) {
        const val = String(this.paymentValues[field.id] ?? '').trim();
        if (field.required && !val) {
          this.errorMessage = `Please enter ${field.label}.`;
          return;
        }
      }
    }

    this.submitting = true;
    this.api.enrollCourse({
      courseId: this.course.id,
      studentName: this.form.studentName.trim(),
      email: this.form.email.trim(),
      phone: this.form.phone.trim(),
      organization: this.form.organization.trim(),
      notes: this.form.notes.trim(),
      preferredFormat: this.course.deliveryMode,
      paymentMethodId: this.requiresPayment ? this.selectedMethod?.id : undefined,
      paymentFields: this.requiresPayment ? this.paymentValues : undefined
    }).subscribe({
      next: (res) => {
        this.submitting = false;
        this.submittedResult = res;
        if (res?.enrollment?.id) {
          saveLocalEnrollment({
            courseId: this.course!.id,
            enrollmentId: res.enrollment.id,
            accessCode: res.enrollment.accessCode,
            email: res.enrollment.email,
            studentName: res.enrollment.studentName,
            status: res.enrollment.status
          });
        }
        this.enrolled.emit(res);
        if (this.requiresPayment && res?.autoOpenWhatsapp && res?.adminWhatsappUrl) {
          try {
            window.open(res.adminWhatsappUrl, '_blank', 'noopener');
          } catch {
            // Popup blocked; button remains visible in modal
          }
        }
      },
      error: (err) => {
        this.submitting = false;
        this.errorMessage = err?.error?.error || 'Could not submit enrollment. Please check your details and try again.';
      }
    });
  }
}
