import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { CartService } from '../../services/cart.service';
import { SiteContentService } from '../../services/site-content.service';
import { CmsLinkComponent } from '../../components/cms-link/cms-link.component';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, CmsLinkComponent],
  template: `
    <section class="bg-white dark:bg-brand-dark text-slate-900 dark:text-white py-12 lg:py-16 border-b border-slate-200 dark:border-slate-800 transition-colors duration-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span class="text-xs font-bold uppercase tracking-widest text-brand-accent">{{ c.eyebrow || 'Secure Checkout' }}</span>
            <h1 class="text-3xl sm:text-4xl font-extrabold font-cinzel mt-1">{{ c.title || 'Cart & SSLCommerz Checkout' }}</h1>
          </div>
          <app-cms-link [path]="c.backPath || '/coaching-sessions'" [label]="c.backLabel || '← Continue Browsing Coaching Sessions'"
            className="text-sm font-semibold text-brand-blue hover:underline"></app-cms-link>
        </div>
      </div>
    </section>

    <section class="py-14 bg-slate-50 dark:bg-brand-dark min-h-[70vh] transition-colors duration-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <!-- Empty Cart State -->
        <div *ngIf="cartService.getItems().length === 0"
             class="max-w-xl mx-auto bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-10 text-center space-y-5 shadow-executive">
          <div class="w-16 h-16 mx-auto rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-3xl">
            🛒
          </div>
          <h2 class="text-2xl font-bold font-cinzel text-slate-900 dark:text-white">{{ c.emptyTitle || 'Your Cart Is Empty' }}</h2>
          <p class="text-sm text-slate-600 dark:text-slate-400">
            {{ c.emptyText || 'Explore our 1-on-1 Virtual Executive Coaching Session and add it to your cart to proceed with SSLCommerz checkout.' }}
          </p>
          <app-cms-link [path]="c.emptyButton?.path || '/coaching-sessions'" [label]="c.emptyButton?.label || 'Browse Coaching Sessions'"
             className="inline-block px-6 py-3.5 rounded-xl bg-gradient-to-r from-brand-accent to-brand-accentLight text-brand-dark font-bold text-sm uppercase tracking-wider shadow-gold-glow hover:brightness-110 transition"></app-cms-link>
        </div>

        <!-- Cart + Checkout Form -->
        <div *ngIf="cartService.getItems().length > 0" class="grid grid-cols-1 lg:grid-cols-12 gap-8">

          <!-- Left: Billing Form & Cart Items -->
          <div class="lg:col-span-7 space-y-8">
            <!-- Cart Items -->
            <div class="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm">
              <h2 class="text-lg font-bold font-cinzel text-slate-900 dark:text-white mb-5">
                Selected Virtual Products ({{ cartService.getTotalCount() }})
              </h2>

              <div class="divide-y divide-slate-200 dark:divide-slate-800">
                <div *ngFor="let item of cartService.getItems()"
                     class="py-5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div class="space-y-1">
                    <span class="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-brand-accent/15 text-brand-dark dark:text-brand-accent">
                      {{ item.type }}
                    </span>
                    <h3 class="font-bold text-slate-900 dark:text-white">{{ item.title }}</h3>
                    <p class="text-xs text-slate-500 dark:text-slate-400">{{ item.deliveryMode }} &bull; {{ item.duration }}</p>
                    <p class="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Unit Price: {{ item.currency }} {{ item.unitPrice | number }}
                    </p>
                  </div>

                  <div class="flex items-center gap-4">
                    <div class="inline-flex items-center rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
                      <button type="button" (click)="cartService.updateQuantity(item.productId, item.quantity - 1)"
                              class="px-3 py-1.5 font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-l-xl">
                        &minus;
                      </button>
                      <span class="px-3.5 py-1.5 text-sm font-bold text-slate-900 dark:text-white">{{ item.quantity }}</span>
                      <button type="button" (click)="cartService.updateQuantity(item.productId, item.quantity + 1)"
                              class="px-3 py-1.5 font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-r-xl">
                        +
                      </button>
                    </div>

                    <div class="text-right min-w-[110px]">
                      <div class="font-extrabold text-slate-900 dark:text-white">
                        BDT {{ (item.unitPrice * item.quantity) | number }}
                      </div>
                      <button type="button" (click)="cartService.removeItem(item.productId)"
                              class="text-xs text-red-600 hover:underline mt-0.5">
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Billing Information -->
            <div class="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm">
              <h2 class="text-lg font-bold font-cinzel text-slate-900 dark:text-white mb-5">
                Client Billing Details
              </h2>

              <form class="space-y-4">
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">Full Name *</label>
                    <input type="text" [(ngModel)]="customer.name" name="name" required placeholder="e.g. Tariq Hasan"
                           class="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-brand-accent">
                  </div>
                  <div>
                    <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">Email Address *</label>
                    <input type="email" [(ngModel)]="customer.email" name="email" required placeholder="you@company.com"
                           class="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-brand-accent">
                  </div>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">Phone Number *</label>
                    <input type="tel" [(ngModel)]="customer.phone" name="phone" required placeholder="+880 17XX XXXXXX"
                           class="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-brand-accent">
                  </div>
                  <div>
                    <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">Organization / Role</label>
                    <input type="text" [(ngModel)]="customer.organization" name="organization" placeholder="Company or Executive Title"
                           class="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-brand-accent">
                  </div>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div class="sm:col-span-2">
                    <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">Address</label>
                    <input type="text" [(ngModel)]="customer.address" name="address" placeholder="Gulshan, Dhaka"
                           class="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-brand-accent">
                  </div>
                  <div>
                    <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">City</label>
                    <input type="text" [(ngModel)]="customer.city" name="city" placeholder="Dhaka"
                           class="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-brand-accent">
                  </div>
                </div>

                <div>
                  <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">Coaching Goals / Notes</label>
                  <textarea [(ngModel)]="customer.notes" name="notes" rows="3" placeholder="Optional: share key leadership topics you'd like to focus on..."
                            class="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-brand-accent"></textarea>
                </div>
              </form>
            </div>
          </div>

          <!-- Right: Order Summary & SSLCommerz Trigger -->
          <div class="lg:col-span-5">
            <div class="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-executive sticky top-28 space-y-6">
              <div class="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
                <h2 class="text-lg font-bold font-cinzel text-slate-900 dark:text-white">Order Summary</h2>
                <span class="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-900 dark:text-amber-300">
                  Sandbox Mode
                </span>
              </div>

              <div class="space-y-3 text-sm">
                <div class="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>Subtotal ({{ cartService.getTotalCount() }} item{{ cartService.getTotalCount() > 1 ? 's' : '' }})</span>
                  <span class="font-semibold">BDT {{ cartService.getSubtotal() | number }}</span>
                </div>
                <div class="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>Delivery (Virtual Product)</span>
                  <span class="text-emerald-600 font-semibold">Free / Digital</span>
                </div>
                <div class="border-t border-slate-200 dark:border-slate-800 pt-3 flex justify-between items-baseline">
                  <span class="font-bold text-slate-900 dark:text-white">Total Payable</span>
                  <span class="text-2xl font-extrabold font-cinzel text-slate-900 dark:text-white">
                    BDT {{ cartService.getSubtotal() | number }}
                  </span>
                </div>
              </div>

              <!-- SSLCommerz Info Box -->
              <div class="rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-4 space-y-2">
                <div class="flex items-center justify-between">
                  <span class="text-xs font-extrabold uppercase tracking-wider text-brand-blue">SSLCommerz Payment Gateway</span>
                  <span class="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-900/50 text-brand-blue">256-Bit SSL</span>
                </div>
                <p class="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Pay securely in BDT using Visa, MasterCard, American Express, bKash, Nagad, Rocket, or Bangladeshi Internet Banking.
                </p>
              </div>

              <div *ngIf="errorMessage"
                   class="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-xs text-red-700 dark:text-red-300 font-medium">
                {{ errorMessage }}
              </div>

              <button type="button"
                      [disabled]="isProcessing"
                      (click)="proceedToSslCommerz()"
                      class="w-full py-4 px-6 rounded-xl bg-gradient-to-r from-brand-accent to-brand-accentLight text-brand-dark font-extrabold text-sm uppercase tracking-wider shadow-gold-glow hover:brightness-110 transition disabled:opacity-60 cursor-pointer">
                <span *ngIf="!isProcessing">Pay BDT {{ cartService.getSubtotal() | number }} with SSLCommerz &rarr;</span>
                <span *ngIf="isProcessing">Connecting to SSLCommerz Sandbox...</span>
              </button>
            </div>
          </div>

        </div>
      </div>
    </section>
  `
})
export class CheckoutComponent implements OnInit {
  c: any = {};
  customer = {
    name: '',
    email: '',
    phone: '',
    organization: '',
    address: 'Dhaka, Bangladesh',
    city: 'Dhaka',
    country: 'Bangladesh',
    notes: ''
  };

  isProcessing = false;
  errorMessage = '';

  constructor(
    public cartService: CartService,
    private apiService: ApiService,
    private site: SiteContentService
  ) {}

  ngOnInit(): void {
    this.site.page('checkout').subscribe((page) => {
      if (page) this.c = page;
    });
  }

  proceedToSslCommerz(): void {
    this.errorMessage = '';
    if (!this.customer.name.trim() || !this.customer.email.trim() || !this.customer.phone.trim()) {
      this.errorMessage = 'Please enter your Full Name, Email Address, and Phone Number before proceeding.';
      return;
    }

    this.isProcessing = true;
    const items = this.cartService.getItems().map(i => ({
      productId: i.productId,
      quantity: i.quantity
    }));

    this.apiService.initSslCommerzCheckout({ items, customer: this.customer }).subscribe({
      next: (res) => {
        if (res && res.gatewayUrl) {
          window.location.href = res.gatewayUrl;
        } else {
          this.isProcessing = false;
          this.errorMessage = 'Could not obtain SSLCommerz gateway redirect URL.';
        }
      },
      error: (err) => {
        this.isProcessing = false;
        this.errorMessage = err?.error?.error || 'Failed to initialize SSLCommerz payment session.';
      }
    });
  }
}
