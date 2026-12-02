import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { CartService } from '../../services/cart.service';
import { SiteContentService } from '../../services/site-content.service';
import { CmsLinkComponent } from '../../components/cms-link/cms-link.component';

@Component({
  selector: 'app-payment-result',
  standalone: true,
  imports: [CommonModule, RouterLink, CmsLinkComponent],
  template: `
    <section class="py-16 lg:py-24 bg-slate-50 dark:bg-brand-dark min-h-[80vh] flex items-center transition-colors duration-200">
      <div class="max-w-2xl mx-auto px-4 sm:px-6 w-full">
        <div class="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 sm:p-10 shadow-executive text-center space-y-6">

          <!-- Status Icon -->
          <div class="w-20 h-20 mx-auto rounded-full flex items-center justify-center text-3xl font-bold"
               [ngClass]="{
                 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600': status === 'success',
                 'bg-red-100 dark:bg-red-900/40 text-red-600': status === 'fail',
                 'bg-amber-100 dark:bg-amber-900/40 text-amber-600': status === 'cancel'
               }">
            <span *ngIf="status === 'success'">&#10003;</span>
            <span *ngIf="status === 'fail'">&#10006;</span>
            <span *ngIf="status === 'cancel'">!</span>
          </div>

          <!-- Heading -->
          <div class="space-y-2">
            <span class="inline-block text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              {{ c.eyebrow || 'SSLCommerz Sandbox Receipt' }}
            </span>
            <h1 class="text-3xl font-extrabold font-cinzel text-slate-900 dark:text-white">
              <ng-container *ngIf="status === 'success'">{{ c.successTitle || 'Payment Successful!' }}</ng-container>
              <ng-container *ngIf="status === 'fail'">{{ c.failTitle || 'Payment Failed' }}</ng-container>
              <ng-container *ngIf="status === 'cancel'">{{ c.cancelTitle || 'Payment Cancelled' }}</ng-container>
            </h1>
            <p class="text-sm text-slate-600 dark:text-slate-400">
              <ng-container *ngIf="status === 'success'">
                {{ c.successText || 'Thank you for purchasing your Virtual Coaching Session with MMR Rise. Your order is confirmed.' }}
              </ng-container>
              <ng-container *ngIf="status === 'fail'">
                {{ c.failText || 'Your transaction could not be completed by the payment gateway. Please try again.' }}
              </ng-container>
              <ng-container *ngIf="status === 'cancel'">
                {{ c.cancelText || 'You cancelled the SSLCommerz checkout session. Your cart items are still saved.' }}
              </ng-container>
            </p>
          </div>

          <!-- Order Details Card -->
          <div *ngIf="order" class="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 text-left text-sm space-y-2.5">
            <div class="flex justify-between">
              <span class="text-slate-500 dark:text-slate-400">Order ID</span>
              <span class="font-bold text-slate-900 dark:text-white">{{ order.orderId }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-slate-500 dark:text-slate-400">Transaction ID</span>
              <code class="font-bold text-brand-blue">{{ order.tranId }}</code>
            </div>
            <div class="flex justify-between">
              <span class="text-slate-500 dark:text-slate-400">Amount</span>
              <span class="font-extrabold text-slate-900 dark:text-white">{{ order.currency }} {{ order.totalAmount | number }}</span>
            </div>
            <div *ngIf="order.cardType" class="flex justify-between">
              <span class="text-slate-500 dark:text-slate-400">Payment Channel</span>
              <span class="font-semibold text-slate-800 dark:text-slate-200">{{ order.cardType }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-slate-500 dark:text-slate-400">Status</span>
              <span class="font-bold"
                    [ngClass]="{
                      'text-emerald-600': order.status === 'PAID',
                      'text-red-600': order.status === 'FAILED',
                      'text-amber-600': order.status === 'CANCELLED'
                    }">
                {{ order.status }}
              </span>
            </div>
          </div>

          <!-- Actions -->
          <div class="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <app-cms-link *ngIf="status === 'success'" [path]="c.successButton?.path || '/booking'" [label]="c.successButton?.label || 'Schedule Your Session Slot →'"
               className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-gradient-to-r from-brand-accent to-brand-accentLight text-brand-dark font-bold text-sm uppercase tracking-wider shadow-gold-glow hover:brightness-110 transition"></app-cms-link>
            <app-cms-link *ngIf="status !== 'success'" [path]="c.retryButton?.path || '/checkout'" [label]="c.retryButton?.label || 'Return to Checkout'"
               className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-gradient-to-r from-brand-accent to-brand-accentLight text-brand-dark font-bold text-sm uppercase tracking-wider shadow-gold-glow hover:brightness-110 transition"></app-cms-link>
            <app-cms-link [path]="c.backButton?.path || '/coaching-sessions'" [label]="c.backButton?.label || 'Back to Coaching Store'"
               className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold text-sm hover:bg-slate-200 dark:hover:bg-slate-700 transition"></app-cms-link>
          </div>

        </div>
      </div>
    </section>
  `
})
export class PaymentResultComponent implements OnInit {
  status: 'success' | 'fail' | 'cancel' = 'success';
  order: any = null;
  c: any = {};

  constructor(
    private route: ActivatedRoute,
    private apiService: ApiService,
    private cartService: CartService,
    private site: SiteContentService
  ) {}

  ngOnInit(): void {
    this.site.page('payment').subscribe((page) => {
      if (page) this.c = page;
    });
    const paramStatus = this.route.snapshot.paramMap.get('status');
    if (paramStatus === 'fail' || paramStatus === 'cancel' || paramStatus === 'success') {
      this.status = paramStatus;
    }

    if (this.status === 'success') {
      this.cartService.clearCart();
    }

    const tranId = this.route.snapshot.queryParamMap.get('tran_id');
    if (tranId) {
      this.apiService.getOrderByTranId(tranId).subscribe({
        next: (ord) => { this.order = ord; },
        error: () => {}
      });
    }
  }
}
