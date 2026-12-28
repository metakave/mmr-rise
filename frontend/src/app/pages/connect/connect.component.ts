import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ApiService, BookingSlot } from '../../services/api.service';
import { SiteContentService } from '../../services/site-content.service';
import { DateDisplayPipe } from '../../pipes/date-display.pipe';
import { CmsBlocksComponent } from '../../components/cms-blocks/cms-blocks.component';

interface DayOption {
  dateStr: string;
  dayName: string;
  dayNum: number;
  monthName: string;
  isFriday: boolean;
  isToday: boolean;
}

@Component({
  selector: 'app-connect',
  standalone: true,
  imports: [CommonModule, FormsModule, DateDisplayPipe, CmsBlocksComponent],
  template: `
    <section class="bg-white dark:bg-gradient-to-b dark:from-brand-dark dark:via-brand-navy dark:to-brand-dark text-slate-900 dark:text-white py-14 lg:py-20 border-b border-slate-200 dark:border-slate-800">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="max-w-3xl space-y-4">
          <span class="text-xs font-bold uppercase tracking-widest text-brand-accent bg-brand-accent/15 dark:bg-brand-accent/20 px-3 py-1 rounded-full border border-brand-accent/30">
            {{ c.hero?.eyebrow || 'Message & Booking' }}
          </span>
          <h1 class="text-4xl sm:text-5xl font-extrabold tracking-tight font-cinzel">
            {{ c.hero?.title || 'One page to reach MMR Rise' }}
          </h1>
          <p class="text-lg text-slate-600 dark:text-slate-300 font-light leading-relaxed">
            {{ c.hero?.intro || 'Send a message or book a 20-minute consultation from the same page. Choose what fits your timeline.' }}
          </p>
        </div>
      </div>
    </section>

    <section class="py-12 lg:py-16 bg-brand-surface dark:bg-brand-dark min-h-[70vh]">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div class="inline-flex rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1 shadow-sm">
          <button type="button" (click)="setTab('message')"
                  class="px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition"
                  [ngClass]="activeTab === 'message'
                    ? 'bg-brand-accent text-brand-dark shadow'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'">
            {{ c.messageTabLabel || 'Send a Message' }}
          </button>
          <button type="button" (click)="setTab('booking')"
                  class="px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition"
                  [ngClass]="activeTab === 'booking'
                    ? 'bg-brand-accent text-brand-dark shadow'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'">
            {{ c.bookingTabLabel || 'Book a Call' }}
          </button>
        </div>

        <div *ngIf="activeTab === 'message'" class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-10 shadow-sm">
          <div *ngIf="messageSubmitted" class="text-center space-y-3 py-8">
            <div class="text-emerald-700 dark:text-emerald-400 font-bold text-lg">Message received</div>
            <p class="text-sm text-slate-600 dark:text-slate-300">Thank you{{ lastSenderName ? ', ' + lastSenderName : '' }}. We will reply within 1–2 working days.</p>
            <button type="button" (click)="messageSubmitted = false" class="text-xs font-bold text-brand-blue underline">Send another message</button>
            <div class="pt-4">
              <button type="button" (click)="setTab('booking')" class="px-5 py-2.5 rounded-xl bg-brand-accent text-brand-dark font-bold text-xs uppercase tracking-wider">
                Or book a Clarity Call
              </button>
            </div>
          </div>

          <form *ngIf="!messageSubmitted" (ngSubmit)="sendMessage()" class="space-y-4 text-xs">
            <div class="mb-2">
              <h2 class="text-2xl font-bold font-cinzel text-slate-900 dark:text-white">{{ c.messageTitle || 'Send an executive message' }}</h2>
              <p class="text-slate-500 dark:text-slate-400 mt-1">{{ c.messageIntro || 'Tell us what you need. Prefer a live conversation? Switch to Book a Call.' }}</p>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Your Name *</label>
                <input type="text" [(ngModel)]="messageForm.name" name="name" required
                       class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-accent">
              </div>
              <div>
                <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Email *</label>
                <input type="email" [(ngModel)]="messageForm.email" name="email" required
                       class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-accent">
              </div>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Phone / WhatsApp</label>
                <input type="tel" [(ngModel)]="messageForm.phone" name="phone"
                       class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-accent">
              </div>
              <div>
                <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">I am interested in</label>
                <select [(ngModel)]="messageForm.serviceInterest" name="serviceInterest"
                        class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-accent">
                  <option value="Coaching">Executive Coaching</option>
                  <option value="Training">Corporate Training</option>
                  <option value="Advisory">Strategic Advisory</option>
                  <option value="TechRise">TechRise</option>
                  <option value="Keynote Speaking">Keynote Speaking</option>
                  <option value="Other">Other / General</option>
                </select>
              </div>
            </div>
            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Subject</label>
              <input type="text" [(ngModel)]="messageForm.subject" name="subject"
                     class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-accent">
            </div>
            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Message *</label>
              <textarea rows="4" [(ngModel)]="messageForm.message" name="message" required
                        class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-accent"></textarea>
            </div>
            <button type="submit" [disabled]="messageLoading"
                    class="w-full py-4 rounded-xl bg-gradient-to-r from-brand-accent to-brand-accentLight text-brand-dark font-extrabold text-xs uppercase tracking-wider hover:brightness-110 disabled:opacity-50">
              <span *ngIf="!messageLoading">Send Message →</span>
              <span *ngIf="messageLoading">Sending...</span>
            </button>
          </form>
        </div>

        <div *ngIf="activeTab === 'booking'" class="space-y-6">
          <div *ngIf="confirmedBooking" class="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-200 dark:border-slate-800 shadow-sm text-center space-y-4 max-w-2xl mx-auto">
            <div class="text-emerald-700 dark:text-emerald-400 font-bold uppercase tracking-wider text-xs">Consultation scheduled</div>
            <h2 class="text-2xl font-extrabold font-cinzel text-slate-900 dark:text-white">Session confirmed</h2>
            <p class="text-sm text-slate-600 dark:text-slate-300">
              {{ confirmedBooking.date | dateDisplay }} · {{ confirmedBooking.timeSlot }} · Ref {{ confirmedBooking.id }}
            </p>
            <button type="button" (click)="resetBooking()" class="px-5 py-2.5 rounded-xl bg-brand-navy text-white text-xs font-bold uppercase tracking-wider">
              Book another slot
            </button>
          </div>

          <ng-container *ngIf="!confirmedBooking">
            <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
              <div>
                <h2 class="text-2xl font-bold font-cinzel text-slate-900 dark:text-white">{{ c.bookingTitle || 'Book a 20-minute consultation' }}</h2>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">{{ c.bookingIntro || 'Saturday–Thursday, 9:00 AM – 9:00 PM BST. Friday closed.' }}</p>
              </div>
              <div class="flex gap-2 overflow-x-auto pb-1">
                <button type="button" *ngFor="let day of upcomingDays"
                        (click)="!day.isFriday && selectDate(day.dateStr)"
                        [disabled]="day.isFriday"
                        class="min-w-[72px] rounded-2xl border px-3 py-2 text-center transition"
                        [ngClass]="{
                          'opacity-40 cursor-not-allowed border-slate-200 dark:border-slate-700': day.isFriday,
                          'border-brand-accent bg-amber-50 dark:bg-brand-navy ring-2 ring-brand-accent/30': selectedDate === day.dateStr && !day.isFriday,
                          'border-slate-200 dark:border-slate-700 hover:border-brand-accent': selectedDate !== day.dateStr && !day.isFriday
                        }">
                  <div class="text-[10px] uppercase tracking-wider text-slate-500">{{ day.dayName }}</div>
                  <div class="text-lg font-black text-slate-900 dark:text-white">{{ day.dayNum }}</div>
                  <div class="text-[10px] text-slate-500">{{ day.monthName }}</div>
                </button>
              </div>
              <p class="text-xs text-slate-500 dark:text-slate-400">
                Slots for <strong class="text-slate-900 dark:text-white">{{ selectedDateWeekday }}, {{ selectedDate | dateDisplay }}</strong>
              </p>
              <div *ngIf="loadingSlots" class="text-xs text-slate-500">Loading slots...</div>
              <div *ngIf="!loadingSlots && isFridaySelected" class="text-sm text-rose-600">Friday is closed. Pick another day.</div>
              <div *ngIf="!loadingSlots && !isFridaySelected" class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                <button type="button" *ngFor="let slot of slots"
                        (click)="slot.available !== false && selectSlot(slot)"
                        [disabled]="slot.available === false"
                        class="rounded-xl border px-3 py-2 text-xs font-semibold transition"
                        [ngClass]="{
                          'opacity-40 cursor-not-allowed': slot.available === false,
                          'border-brand-accent bg-amber-50 dark:bg-brand-navy text-brand-dark dark:text-white': selectedSlot?.time === slot.time,
                          'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-brand-accent': selectedSlot?.time !== slot.time && slot.available !== false
                        }">
                  {{ slot.time }}
                </button>
              </div>
            </div>

            <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm">
              <form (ngSubmit)="submitBooking()" class="space-y-4 text-xs">
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Full name *</label>
                    <input type="text" [(ngModel)]="bookingForm.clientName" name="clientName" required
                           class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-accent">
                  </div>
                  <div>
                    <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Organization</label>
                    <input type="text" [(ngModel)]="bookingForm.organization" name="organization"
                           class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-accent">
                  </div>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Email *</label>
                    <input type="email" [(ngModel)]="bookingForm.clientEmail" name="clientEmail" required
                           class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-accent">
                  </div>
                  <div>
                    <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Phone *</label>
                    <input type="tel" [(ngModel)]="bookingForm.clientPhone" name="clientPhone" required
                           class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-accent">
                  </div>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Engagement type *</label>
                    <select [(ngModel)]="bookingForm.engagementType" name="engagementType" required
                            class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-accent">
                      <option *ngFor="let opt of engagementTypeOptions" [value]="opt">{{ opt }}</option>
                    </select>
                  </div>
                  <div>
                    <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Selected slot</label>
                    <div class="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-sm text-slate-700 dark:text-slate-200">
                      <span *ngIf="selectedSlot">{{ selectedDate | dateDisplay }} · {{ selectedSlot.time }}</span>
                      <span *ngIf="!selectedSlot" class="text-slate-400">Pick a time above</span>
                    </div>
                  </div>
                </div>
                <div>
                  <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Notes</label>
                  <textarea rows="2" [(ngModel)]="bookingForm.notes" name="notes"
                            class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-accent"></textarea>
                </div>
                <button type="submit" [disabled]="bookingSubmitting"
                        class="w-full py-4 rounded-xl bg-brand-blue hover:bg-brand-blueLight text-white font-extrabold text-xs uppercase tracking-wider disabled:opacity-50">
                  <span *ngIf="!bookingSubmitting">Confirm booking →</span>
                  <span *ngIf="bookingSubmitting">Scheduling...</span>
                </button>
              </form>
            </div>
          </ng-container>
        </div>
      </div>
    </section>
    <app-cms-blocks [blocks]="c.extraBlocks"></app-cms-blocks>
  `
})
export class ConnectComponent implements OnInit {
  c: any = {};
  activeTab: 'message' | 'booking' = 'message';
  messageLoading = false;
  messageSubmitted = false;
  lastSenderName = '';
  messageForm = {
    name: '',
    email: '',
    phone: '',
    subject: '',
    serviceInterest: 'Coaching',
    message: '',
    source: 'connect'
  };

  selectedDate = '';
  selectedDateWeekday = '';
  isFridaySelected = false;
  upcomingDays: DayOption[] = [];
  slots: BookingSlot[] = [];
  selectedSlot: BookingSlot | null = null;
  loadingSlots = false;
  bookingSubmitting = false;
  confirmedBooking: any = null;
  bookingForm = {
    clientName: '',
    organization: '',
    clientEmail: '',
    clientPhone: '',
    engagementType: 'Coaching',
    mode: 'Virtual (Google Meet / Zoom HD)',
    notes: ''
  };

  constructor(
    private api: ApiService,
    private site: SiteContentService,
    private route: ActivatedRoute
  ) {}

  get engagementTypeOptions(): string[] {
    const fromCms = Array.isArray(this.c?.engagementTypes)
      ? this.c.engagementTypes.map((item: any) => String(item || '').trim()).filter(Boolean)
      : [];
    return fromCms.length ? fromCms : ['Training', 'Coaching'];
  }

  ngOnInit(): void {
    this.site.page('connect').subscribe((page) => {
      if (page) this.c = page;
    });
    this.api.trackConnectEvent('page_view').subscribe();
    this.route.queryParamMap.subscribe((params) => {
      const tab = String(params.get('tab') || '').toLowerCase();
      if (tab === 'booking' || tab === 'book') this.setTab('booking', false);
      else if (tab === 'message' || tab === 'contact') this.setTab('message', false);
      const interest = params.get('interest');
      if (interest) this.messageForm.serviceInterest = interest;
      const engagement = String(params.get('engagementType') || '').trim();
      if (engagement) this.bookingForm.engagementType = this.pickEngagement(engagement);
    });
    this.buildUpcomingDays();
    let initial = new Date();
    if (initial.getDay() === 5) initial.setDate(initial.getDate() + 1);
    this.selectedDate = this.formatDate(initial);
    this.onDateChanged();
  }

  setTab(tab: 'message' | 'booking', track = true): void {
    this.activeTab = tab;
    if (track) {
      this.api.trackConnectEvent(tab === 'message' ? 'tab_message' : 'tab_booking').subscribe();
    }
  }

  sendMessage(): void {
    if (!this.messageForm.name || !this.messageForm.email || !this.messageForm.message) return;
    this.messageLoading = true;
    this.lastSenderName = this.messageForm.name.trim().split(' ')[0] || '';
    this.api.submitContact({ ...this.messageForm, source: 'connect' }).subscribe({
      next: () => {
        this.messageLoading = false;
        this.messageSubmitted = true;
        this.messageForm = {
          name: '',
          email: '',
          phone: '',
          subject: '',
          serviceInterest: 'Coaching',
          message: '',
          source: 'connect'
        };
      },
      error: () => {
        this.messageLoading = false;
        alert('Could not send message. Please try again or email contact@mmrrise.com.');
      }
    });
  }

  private pickEngagement(preferred: string): string {
    const options = this.engagementTypeOptions;
    const match = options.find((item) => item.toLowerCase() === preferred.toLowerCase());
    return match || options[0] || preferred;
  }

  buildUpcomingDays(): void {
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    this.upcomingDays = [];
    const current = new Date();
    for (let i = 0; i < 14; i += 1) {
      const d = new Date(current);
      d.setDate(current.getDate() + i);
      this.upcomingDays.push({
        dateStr: this.formatDate(d),
        dayName: dayNames[d.getDay()],
        dayNum: d.getDate(),
        monthName: monthNames[d.getMonth()],
        isFriday: d.getDay() === 5,
        isToday: i === 0
      });
    }
  }

  formatDate(d: Date): string {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  selectDate(dateStr: string): void {
    this.selectedDate = dateStr;
    this.onDateChanged();
  }

  onDateChanged(): void {
    if (!this.selectedDate) return;
    const [y, m, d] = this.selectedDate.split('-').map(Number);
    const dateObj = new Date(y, m - 1, d);
    const names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    this.selectedDateWeekday = names[dateObj.getDay()];
    if (dateObj.getDay() === 5) {
      this.isFridaySelected = true;
      this.slots = [];
      this.selectedSlot = null;
      return;
    }
    this.isFridaySelected = false;
    this.selectedSlot = null;
    this.loadingSlots = true;
    this.api.getSlotsForDate(this.selectedDate).subscribe({
      next: (res) => {
        this.loadingSlots = false;
        this.isFridaySelected = !!res.isFriday;
        this.slots = res.slots || [];
        this.selectedDateWeekday = res.weekday || this.selectedDateWeekday;
      },
      error: () => {
        this.loadingSlots = false;
        this.slots = [];
      }
    });
  }

  selectSlot(slot: BookingSlot): void {
    this.selectedSlot = slot;
  }

  submitBooking(): void {
    if (!this.selectedSlot) {
      alert('Please select an available time slot.');
      return;
    }
    if (!this.bookingForm.clientName || !this.bookingForm.clientEmail || !this.bookingForm.clientPhone) {
      alert('Name, email, and phone are required.');
      return;
    }
    this.bookingSubmitting = true;
    this.api.createBooking({
      packageId: 'pkg-20min-advisory',
      packageName: '20-Minute Strategic Consultation',
      date: this.selectedDate,
      timeSlot: this.selectedSlot.time,
      clientName: this.bookingForm.clientName,
      clientEmail: this.bookingForm.clientEmail,
      clientPhone: this.bookingForm.clientPhone,
      organization: this.bookingForm.organization,
      engagementType: this.bookingForm.engagementType,
      mode: this.bookingForm.mode,
      notes: this.bookingForm.notes,
      fee: 5000,
      source: 'connect'
    }).subscribe({
      next: (res) => {
        this.bookingSubmitting = false;
        this.confirmedBooking = res.booking;
        window.scrollTo({ top: 120, behavior: 'smooth' });
      },
      error: (err) => {
        this.bookingSubmitting = false;
        alert(err?.error?.error || 'Booking failed. Please try again.');
      }
    });
  }

  resetBooking(): void {
    this.confirmedBooking = null;
    this.selectedSlot = null;
    this.bookingForm = {
      clientName: '',
      organization: '',
      clientEmail: '',
      clientPhone: '',
      engagementType: this.engagementTypeOptions[0] || 'Coaching',
      mode: 'Virtual (Google Meet / Zoom HD)',
      notes: ''
    };
    this.onDateChanged();
  }
}
