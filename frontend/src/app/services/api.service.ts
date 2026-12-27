import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import {
  FALLBACK_PROFILE,
  FALLBACK_SERVICES,
  FALLBACK_COURSES,
  FALLBACK_PACKAGES,
  FALLBACK_SLOTS,
  FALLBACK_TOPICS,
  FALLBACK_MEDIA,
  FALLBACK_FAQS
} from './fallback-data';

export interface ServiceItem {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  icon: string;
  description: string;
  deliverables: string[];
  duration: string;
  targetAudience: string;
  deliverableFormat: string;
  image?: string;
  heroImage?: string;
  youtubeUrl?: string;
  showYoutube?: boolean;
  youtubeThumbnail?: string;
  useYoutubeThumbnail?: boolean;
  engagementType?: string;
  published?: boolean;
  views?: number;
}

export interface BlogPost {
  title: string;
  slug: string;
  date: string;
  excerpt: string;
  image: string;
  content: string;
  published?: boolean;
  views?: number;
}

export interface CourseItem {
  id: string;
  title: string;
  category: string;
  deliveryMode: string;
  level: string;
  duration: string;
  price: number;
  currency: string;
  originalPrice: number;
  discountPrice?: number;
  showPrice?: boolean;
  showFree?: boolean;
  rating: number;
  reviewCount: number;
  instructor: string;
  shortDescription: string;
  features: string[];
  upcomingBatch: string;
  platform: string;
  image?: string;
  youtubeUrl?: string;
  showYoutube?: boolean;
  youtubeThumbnail?: string;
  useYoutubeThumbnail?: boolean;
  hasAccessContent?: boolean;
  published?: boolean;
  views?: number;
}

export interface ManualPaymentMethod {
  id: string;
  name: string;
  accountNumber: string;
  accountType: string;
  instructions: string;
  badgeColor: string;
  enabled: boolean;
}

export interface ManualPaymentField {
  id: string;
  label: string;
  type: 'text' | 'number' | 'date' | 'tel' | 'email' | 'textarea' | string;
  placeholder: string;
  required: boolean;
  enabled: boolean;
  prefillCoursePrice?: boolean;
}

export interface ManualPaymentSettings {
  enabled: boolean;
  adminWhatsapp: string;
  adminWhatsappLabel: string;
  autoOpenWhatsapp: boolean;
  whatsappMessageIntro: string;
  methods: ManualPaymentMethod[];
  fields: ManualPaymentField[];
}

export interface CourseAccessResponse {
  found: boolean;
  accessGranted: boolean;
  status?: string;
  paymentStatus?: string;
  message?: string;
  adminWhatsappUrl?: string;
  adminWhatsappPhone?: string;
  enrollment?: {
    id: string;
    accessCode?: string;
    studentName: string;
    email: string;
    courseTitle: string;
    paymentMethod?: string;
    amount?: number;
    currency?: string;
    transactionId?: string;
    paymentDate?: string;
    approvedAt?: string;
    accessNote?: string;
    createdAt?: string;
  };
  courseAccess?: {
    accessUrl: string;
    accessVideoUrl: string;
    accessInstructions: string;
    platform: string;
    upcomingBatch: string;
    deliveryMode: string;
    features: string[];
  };
}

export interface BookingPackage {
  id: string;
  name: string;
  duration: string;
  price: number;
  currency: string;
  badge: string;
  description: string;
}

export interface BookingSlot {
  id: string;
  time: string;
  start?: string;
  end?: string;
  period?: 'morning' | 'afternoon' | 'evening' | string;
  available: boolean;
  duration?: string;
  date?: string;
}

export interface SpeakingTopic {
  id: string;
  title: string;
  theme: string;
  audience: string;
  description: string;
  duration: string;
  youtubeUrl?: string;
  showYoutube?: boolean;
  youtubeThumbnail?: string;
  useYoutubeThumbnail?: boolean;
  hasAccessContent?: boolean;
  published?: boolean;
  views?: number;
}

export interface ManualPaymentMethod {
  id: string;
  name: string;
  accountNumber: string;
  accountType: string;
  instructions: string;
  badgeColor: string;
  enabled: boolean;
}

export interface ManualPaymentField {
  id: string;
  label: string;
  type: 'text' | 'number' | 'date' | 'tel' | 'email' | 'textarea' | string;
  placeholder: string;
  required: boolean;
  enabled: boolean;
  prefillCoursePrice?: boolean;
}

export interface ManualPaymentSettings {
  enabled: boolean;
  adminWhatsapp: string;
  adminWhatsappLabel: string;
  autoOpenWhatsapp: boolean;
  whatsappMessageIntro: string;
  methods: ManualPaymentMethod[];
  fields: ManualPaymentField[];
}

export interface CourseAccessResponse {
  found: boolean;
  accessGranted: boolean;
  status?: string;
  paymentStatus?: string;
  message?: string;
  adminWhatsappUrl?: string;
  adminWhatsappPhone?: string;
  enrollment?: {
    id: string;
    accessCode?: string;
    studentName: string;
    email: string;
    courseTitle: string;
    paymentMethod?: string;
    amount?: number;
    currency?: string;
    transactionId?: string;
    paymentDate?: string;
    approvedAt?: string;
    accessNote?: string;
    createdAt?: string;
  };
  courseAccess?: {
    accessUrl: string;
    accessVideoUrl: string;
    accessInstructions: string;
    platform: string;
    upcomingBatch: string;
    deliveryMode: string;
    features: string[];
  };
}

export interface MediaItem {
  id: string;
  type: string;
  title: string;
  source: string;
  duration: string;
  tag: string;
  date: string;
  description: string;
  image?: string;
  url?: string;
  youtubeUrl?: string;
  showYoutube?: boolean;
  youtubeThumbnail?: string;
  useYoutubeThumbnail?: boolean;
  hasAccessContent?: boolean;
  published?: boolean;
  views?: number;
}

export interface ManualPaymentMethod {
  id: string;
  name: string;
  accountNumber: string;
  accountType: string;
  instructions: string;
  badgeColor: string;
  enabled: boolean;
}

export interface ManualPaymentField {
  id: string;
  label: string;
  type: 'text' | 'number' | 'date' | 'tel' | 'email' | 'textarea' | string;
  placeholder: string;
  required: boolean;
  enabled: boolean;
  prefillCoursePrice?: boolean;
}

export interface ManualPaymentSettings {
  enabled: boolean;
  adminWhatsapp: string;
  adminWhatsappLabel: string;
  autoOpenWhatsapp: boolean;
  whatsappMessageIntro: string;
  methods: ManualPaymentMethod[];
  fields: ManualPaymentField[];
}

export interface CourseAccessResponse {
  found: boolean;
  accessGranted: boolean;
  status?: string;
  paymentStatus?: string;
  message?: string;
  adminWhatsappUrl?: string;
  adminWhatsappPhone?: string;
  enrollment?: {
    id: string;
    accessCode?: string;
    studentName: string;
    email: string;
    courseTitle: string;
    paymentMethod?: string;
    amount?: number;
    currency?: string;
    transactionId?: string;
    paymentDate?: string;
    approvedAt?: string;
    accessNote?: string;
    createdAt?: string;
  };
  courseAccess?: {
    accessUrl: string;
    accessVideoUrl: string;
    accessInstructions: string;
    platform: string;
    upcomingBatch: string;
    deliveryMode: string;
    features: string[];
  };
}

export interface FaqItem {
  id?: string;
  category: string;
  question: string;
  answer: string;
  youtubeUrl?: string;
  showYoutube?: boolean;
  youtubeThumbnail?: string;
  useYoutubeThumbnail?: boolean;
  hasAccessContent?: boolean;
  published?: boolean;
  views?: number;
}

export interface ManualPaymentMethod {
  id: string;
  name: string;
  accountNumber: string;
  accountType: string;
  instructions: string;
  badgeColor: string;
  enabled: boolean;
}

export interface ManualPaymentField {
  id: string;
  label: string;
  type: 'text' | 'number' | 'date' | 'tel' | 'email' | 'textarea' | string;
  placeholder: string;
  required: boolean;
  enabled: boolean;
  prefillCoursePrice?: boolean;
}

export interface ManualPaymentSettings {
  enabled: boolean;
  adminWhatsapp: string;
  adminWhatsappLabel: string;
  autoOpenWhatsapp: boolean;
  whatsappMessageIntro: string;
  methods: ManualPaymentMethod[];
  fields: ManualPaymentField[];
}

export interface CourseAccessResponse {
  found: boolean;
  accessGranted: boolean;
  status?: string;
  paymentStatus?: string;
  message?: string;
  adminWhatsappUrl?: string;
  adminWhatsappPhone?: string;
  enrollment?: {
    id: string;
    accessCode?: string;
    studentName: string;
    email: string;
    courseTitle: string;
    paymentMethod?: string;
    amount?: number;
    currency?: string;
    transactionId?: string;
    paymentDate?: string;
    approvedAt?: string;
    accessNote?: string;
    createdAt?: string;
  };
  courseAccess?: {
    accessUrl: string;
    accessVideoUrl: string;
    accessInstructions: string;
    platform: string;
    upcomingBatch: string;
    deliveryMode: string;
    features: string[];
  };
}

export interface VirtualProduct {
  id: string;
  title: string;
  subtitle: string;
  type: string;
  category: string;
  badge: string;
  price: number;
  currency: string;
  duration: string;
  deliveryMode: string;
  instructor: string;
  description: string;
  deliverables: string[];
  inStock: boolean;
  youtubeUrl?: string;
  showYoutube?: boolean;
  youtubeThumbnail?: string;
  useYoutubeThumbnail?: boolean;
  hasAccessContent?: boolean;
  published?: boolean;
  views?: number;
}

export interface ManualPaymentMethod {
  id: string;
  name: string;
  accountNumber: string;
  accountType: string;
  instructions: string;
  badgeColor: string;
  enabled: boolean;
}

export interface ManualPaymentField {
  id: string;
  label: string;
  type: 'text' | 'number' | 'date' | 'tel' | 'email' | 'textarea' | string;
  placeholder: string;
  required: boolean;
  enabled: boolean;
  prefillCoursePrice?: boolean;
}

export interface ManualPaymentSettings {
  enabled: boolean;
  adminWhatsapp: string;
  adminWhatsappLabel: string;
  autoOpenWhatsapp: boolean;
  whatsappMessageIntro: string;
  methods: ManualPaymentMethod[];
  fields: ManualPaymentField[];
}

export interface CourseAccessResponse {
  found: boolean;
  accessGranted: boolean;
  status?: string;
  paymentStatus?: string;
  message?: string;
  adminWhatsappUrl?: string;
  adminWhatsappPhone?: string;
  enrollment?: {
    id: string;
    accessCode?: string;
    studentName: string;
    email: string;
    courseTitle: string;
    paymentMethod?: string;
    amount?: number;
    currency?: string;
    transactionId?: string;
    paymentDate?: string;
    approvedAt?: string;
    accessNote?: string;
    createdAt?: string;
  };
  courseAccess?: {
    accessUrl: string;
    accessVideoUrl: string;
    accessInstructions: string;
    platform: string;
    upcomingBatch: string;
    deliveryMode: string;
    features: string[];
  };
}

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  // Use relative path for production (works on Vercel & Node server)
  private apiUrl = '/api';

  constructor(private http: HttpClient) {}

  getProfile(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/profile`).pipe(
      catchError(() => of(FALLBACK_PROFILE))
    );
  }

  getServices(): Observable<ServiceItem[]> {
    return this.http.get<ServiceItem[]>(`${this.apiUrl}/services`).pipe(
      catchError(() => of(FALLBACK_SERVICES))
    );
  }

  getServiceById(id: string): Observable<ServiceItem | undefined> {
    return this.http.get<ServiceItem>(`${this.apiUrl}/services/${id}`).pipe(
      catchError(() => of(FALLBACK_SERVICES.find(s => s.id === id)))
    );
  }

  trackServiceView(id: string): Observable<{ id: string; views: number }> {
    return this.http.post<{ id: string; views: number }>(`${this.apiUrl}/services/${encodeURIComponent(id)}/view`, {}).pipe(
      catchError(() => of({ id, views: 0 }))
    );
  }

  getCourses(): Observable<CourseItem[]> {
    return this.http.get<CourseItem[]>(`${this.apiUrl}/courses`).pipe(
      catchError(() => of(FALLBACK_COURSES))
    );
  }

  getCourseById(id: string): Observable<CourseItem | undefined> {
    return this.http.get<CourseItem>(`${this.apiUrl}/courses/${encodeURIComponent(id)}`).pipe(
      catchError(() => of(FALLBACK_COURSES.find((course) => course.id === id)))
    );
  }

  trackCourseView(id: string): Observable<{ id: string; views: number }> {
    return this.http.post<{ id: string; views: number }>(`${this.apiUrl}/courses/${encodeURIComponent(id)}/view`, {}).pipe(
      catchError(() => of({ id, views: 0 }))
    );
  }

  getPaymentSettings(): Observable<ManualPaymentSettings> {
    return this.http.get<ManualPaymentSettings>(`${this.apiUrl}/payment-settings`).pipe(
      catchError(() => of({
        enabled: true,
        adminWhatsapp: '+8801714113030',
        adminWhatsappLabel: 'MMR Rise Admissions Admin',
        autoOpenWhatsapp: true,
        whatsappMessageIntro: 'New Course Enrollment & Manual Payment Submission',
        methods: [
          {
            id: 'bkash',
            name: 'bKash',
            accountNumber: '01714-113030',
            accountType: 'Personal (Send Money)',
            instructions: 'Send the exact course fee via bKash Send Money, then submit your Transaction ID and payment details.',
            badgeColor: '#E2136E',
            enabled: true
          },
          {
            id: 'nagad',
            name: 'Nagad',
            accountNumber: '01714-113030',
            accountType: 'Personal (Send Money)',
            instructions: 'Send the exact course fee via Nagad Send Money, then submit your Transaction ID and payment details.',
            badgeColor: '#F6921E',
            enabled: true
          },
          {
            id: 'rocket',
            name: 'Rocket',
            accountNumber: '01714-113030',
            accountType: 'Personal (Send Money)',
            instructions: 'Send the exact course fee via Rocket Send Money, then submit your Transaction ID and payment details.',
            badgeColor: '#8C3494',
            enabled: true
          }
        ],
        fields: [
          { id: 'amount', label: 'Paid Amount (BDT)', type: 'number', placeholder: 'e.g. 25000', required: true, enabled: true, prefillCoursePrice: true },
          { id: 'transactionId', label: 'Transaction ID (TrxID)', type: 'text', placeholder: 'e.g. BGH7K92LMN', required: true, enabled: true },
          { id: 'paymentDate', label: 'Payment Date', type: 'date', placeholder: '', required: true, enabled: true },
          { id: 'senderPhone', label: 'Sender Phone Number', type: 'tel', placeholder: 'e.g. 017XXXXXXXX', required: true, enabled: true }
        ]
      }))
    );
  }

  enrollCourse(data: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/courses/enroll`, data);
  }

  checkCourseAccess(payload: { courseId: string; identifier: string }): Observable<CourseAccessResponse> {
    return this.http.post<CourseAccessResponse>(`${this.apiUrl}/courses/access`, payload);
  }

  getBookingSlots(): Observable<{ slots: BookingSlot[], packages: BookingPackage[] }> {
    return this.http.get<{ slots: BookingSlot[], packages: BookingPackage[] }>(`${this.apiUrl}/bookings/available-slots`).pipe(
      catchError(() => of({ slots: FALLBACK_SLOTS, packages: FALLBACK_PACKAGES }))
    );
  }

  getSlotsForDate(date: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/bookings/slots?date=${date}`).pipe(
      catchError(() => {
        const [y, m, d] = date.split('-').map(Number);
        const dayOfWeek = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
        if (dayOfWeek === 5) {
          return of({
            date,
            weekday: 'Friday',
            isFriday: true,
            available: false,
            message: 'Fridays are non-working days. MMR Rise advisory operates Saturday through Thursday.',
            slots: []
          });
        }
        return of({
          date,
          weekday: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][dayOfWeek],
          isFriday: false,
          available: true,
          slots: FALLBACK_SLOTS.map(s => ({ ...s, id: `${date}_${s.id}`, duration: '20 Minutes' }))
        });
      })
    );
  }

  createBooking(bookingData: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/bookings`, bookingData).pipe(
      catchError(() => of({
        message: 'Consultation scheduled successfully with Mukhlesur Rahman.',
        booking: { id: `MMR-BKG-${Date.now()}`, ...bookingData, bookingStatus: 'Confirmed' }
      }))
    );
  }

  getSpeakingTopics(): Observable<SpeakingTopic[]> {
    return this.http.get<SpeakingTopic[]>(`${this.apiUrl}/speaking`).pipe(
      catchError(() => of(FALLBACK_TOPICS))
    );
  }

  trackSpeakingView(id: string): Observable<{ id: string; views: number }> {
    return this.http.post<{ id: string; views: number }>(`${this.apiUrl}/speaking/${encodeURIComponent(id)}/view`, {}).pipe(
      catchError(() => of({ id, views: 0 }))
    );
  }

  requestSpeaking(data: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/speaking/request`, data).pipe(
      catchError(() => of({
        message: 'Keynote speaking request submitted successfully to Mukhlesur Rahman’s office.',
        request: { id: `SPK-${Date.now()}`, ...data, status: 'Under Review' }
      }))
    );
  }

  getMedia(): Observable<MediaItem[]> {
    return this.http.get<MediaItem[]>(`${this.apiUrl}/media`).pipe(
      catchError(() => of(FALLBACK_MEDIA))
    );
  }

  trackMediaView(id: string): Observable<{ id: string; views: number }> {
    return this.http.post<{ id: string; views: number }>(`${this.apiUrl}/media/${encodeURIComponent(id)}/view`, {}).pipe(
      catchError(() => of({ id, views: 0 }))
    );
  }

  getFaqs(): Observable<FaqItem[]> {
    return this.http.get<FaqItem[]>(`${this.apiUrl}/faqs`).pipe(
      catchError(() => of(FALLBACK_FAQS))
    );
  }

  trackFaqView(id: string): Observable<{ id: string; views: number }> {
    return this.http.post<{ id: string; views: number }>(`${this.apiUrl}/faqs/${encodeURIComponent(id)}/view`, {}).pipe(
      catchError(() => of({ id, views: 0 }))
    );
  }

  trackProductView(id: string): Observable<{ id: string; views: number }> {
    return this.http.post<{ id: string; views: number }>(`${this.apiUrl}/products/${encodeURIComponent(id)}/view`, {}).pipe(
      catchError(() => of({ id, views: 0 }))
    );
  }

  trackTrainingView(id: string): Observable<{ id: string; views: number }> {
    return this.http.post<{ id: string; views: number }>(`${this.apiUrl}/training-portfolio/${encodeURIComponent(id)}/view`, {}).pipe(
      catchError(() => of({ id, views: 0 }))
    );
  }

  submitContact(data: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/contact`, data).pipe(
      catchError(() => of({
        message: 'Thank you for reaching out to MMR Rise. Mukhlesur Rahman’s executive office has received your message.',
        contact: { id: `MSG-${Date.now()}`, ...data, status: 'Unread' }
      }))
    );
  }

  trackConnectEvent(event: string, label = ''): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/analytics/connect`, {
      event,
      source: 'connect',
      label
    }).pipe(
      catchError(() => of({ ok: false }))
    );
  }

  getProducts(): Observable<VirtualProduct[]> {
    return this.http.get<VirtualProduct[]>(`${this.apiUrl}/products`).pipe(
      catchError(() => of([
        {
          id: 'coaching-session-virtual',
          title: '1-on-1 Executive Coaching Session',
          subtitle: 'Confidential Virtual Coaching with Mukhlesur Rahman, PMP, PgMP, PfMP, PCC, DTM',
          type: 'Virtual Product',
          category: 'Coaching Sessions',
          badge: 'Virtual Coaching',
          price: 20000,
          currency: 'BDT',
          duration: '60 - 90 Minutes',
          deliveryMode: 'Virtual (Zoom / Google Meet)',
          instructor: 'Mukhlesur Rahman, PMP, PgMP, PfMP, PCC, DTM',
          description: 'A focused, confidential 1-on-1 virtual executive coaching session designed for CEOs, CXOs, directors, and emerging leaders seeking clarity, strategic judgment, executive presence, and high-stakes stakeholder influence.',
          deliverables: [
            'Live 1-on-1 Virtual Coaching Session (60 - 90 Minutes via Zoom / Google Meet)',
            'Pre-Session Executive Context & Goal Alignment Brief',
            'Confidential ICF-Compliant Coaching Dialogue',
            'Actionable Post-Session Leadership Roadmap & Takeaways',
            'Priority Calendar Scheduling Link upon Checkout'
          ],
          inStock: true
        }
      ]))
    );
  }

  initSslCommerzCheckout(payload: { items: any[]; customer: any }): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/payments/sslcommerz/init`, payload);
  }

  getOrderByTranId(tranId: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/orders/${encodeURIComponent(tranId)}`);
  }

  subscribeNewsletter(email: string, name = ''): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/newsletter`, { email, name }).pipe(
      catchError(() => of({ message: 'Subscribed! You will receive one practical leadership idea every month.' }))
    );
  }

  getBlogs(): Observable<BlogPost[]> {
    return this.http.get<BlogPost[]>(`${this.apiUrl}/blogs`).pipe(
      catchError(() => of([]))
    );
  }

  trackBlogView(slug: string): Observable<{ slug: string; views: number }> {
    return this.http.post<{ slug: string; views: number }>(`${this.apiUrl}/blogs/${encodeURIComponent(slug)}/view`, {}).pipe(
      catchError(() => of({ slug, views: 0 }))
    );
  }

  getTrainingPortfolio(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/training-portfolio`).pipe(
      catchError(() => of([]))
    );
  }
}
