import { Component, HostListener, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { ThemeService } from '../../services/theme.service';
import { CartService } from '../../services/cart.service';
import { SiteContentService, parseLink } from '../../services/site-content.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <header class="sticky top-0 z-50 bg-white/95 dark:bg-brand-dark/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800/80 transition-all duration-300 shadow-sm">
      <div *ngIf="site.announcement?.visible !== false" class="bg-gradient-to-r from-slate-100 via-white to-slate-100 dark:from-brand-navy dark:via-slate-900 dark:to-brand-navy border-b border-slate-200 dark:border-brand-accent/20 py-1.5 px-4 text-center text-xs font-medium text-slate-700 dark:text-slate-300">
        <span class="inline-block px-2 py-0.5 mr-2 rounded bg-brand-accent/20 text-brand-dark dark:text-brand-accent uppercase text-[10px] tracking-wider font-bold">{{ site.announcement?.badge }}</span>
        {{ site.announcement?.text }}
        <a *ngIf="link(site.announcement?.linkPath, '/booking') as dest" [routerLink]="dest.external ? null : dest.path" [href]="dest.external ? dest.href : null" [queryParams]="dest.queryParams" [fragment]="dest.fragment" class="ml-2 text-brand-accent hover:underline font-bold">{{ site.announcement?.linkLabel }}</a>
      </div>

      <div class="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between gap-4 h-20">
          <a routerLink="/" class="flex items-center gap-3 shrink-0 group">
            <div class="w-11 h-11 rounded-xl bg-slate-100 dark:bg-white/10 backdrop-blur-sm p-1.5 border border-slate-200 dark:border-white/20 flex items-center justify-center shadow transition-transform group-hover:scale-105 shrink-0">
              <img [src]="site.logo || 'logo.png'" [alt]="site.logoAlt || 'MMR Rise'" class="w-full h-full object-contain">
            </div>
            <div class="whitespace-nowrap">
              <div class="font-cinzel text-xl xl:text-2xl font-bold tracking-wider text-slate-900 dark:text-white flex items-center leading-tight">
                {{ site.brandName || 'MMR' }} <span class="text-brand-accent ml-1 font-sans font-light">{{ site.brandAccent || 'RISE' }}</span>
              </div>
              <div class="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-widest font-medium">{{ site.tagline || 'Mukhlesur Rahman' }}</div>
            </div>
          </a>

          <nav class="hidden xl:flex flex-1 min-w-0 items-center justify-center gap-0.5 2xl:gap-1 text-[13px] 2xl:text-sm font-medium">
            <ng-container *ngFor="let item of primaryHeaderItems">
              <a *ngIf="!item.children?.length && link(item.path, '/') as dest" [routerLink]="dest.external ? null : dest.path" [href]="dest.external ? dest.href : null" [attr.target]="dest.external ? '_blank' : null" [attr.rel]="dest.external ? 'noopener' : null" routerLinkActive="text-brand-accent bg-slate-100 dark:bg-slate-800/60 font-semibold" [routerLinkActiveOptions]="{exact: dest.path === '/'}" [queryParams]="dest.queryParams" [fragment]="dest.fragment"
                 class="px-2.5 py-2 rounded-md whitespace-nowrap shrink-0 text-slate-700 dark:text-slate-300 hover:text-brand-blue dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/40 transition">
                {{ item.label }}
              </a>
              <div *ngIf="item.children?.length" class="relative group shrink-0">
                <button type="button" class="px-2.5 py-2 rounded-md whitespace-nowrap text-slate-700 dark:text-slate-300 hover:text-brand-blue dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/40 flex items-center gap-1 transition">
                  <span>{{ item.label }}</span>
                  <svg class="w-3.5 h-3.5 text-slate-400 group-hover:rotate-180 transition-transform duration-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
                  </svg>
                </button>
                <div class="absolute left-0 top-full pt-2 w-60 hidden group-hover:block z-50">
                  <div class="rounded-xl bg-white dark:bg-brand-dark/95 backdrop-blur-xl border border-slate-200 dark:border-slate-700/60 shadow-2xl py-2 transition-all animate-fadeIn">
                    <ng-container *ngFor="let child of visible(item.children)">
                      <a *ngIf="link(child.path, '/') as dest" [routerLink]="dest.external ? null : dest.path" [href]="dest.external ? dest.href : null" [attr.target]="dest.external ? '_blank' : null" [attr.rel]="dest.external ? 'noopener' : null" [queryParams]="dest.queryParams" [fragment]="dest.fragment" routerLinkActive="text-brand-accent bg-slate-100 dark:bg-slate-800/60"
                         class="block px-4 py-2.5 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-brand-navy hover:text-brand-accent transition">
                        <div class="font-semibold text-slate-900 dark:text-white">{{ child.label }}</div>
                        <div *ngIf="child.description" class="text-xs text-slate-500 dark:text-slate-400">{{ child.description }}</div>
                      </a>
                    </ng-container>
                  </div>
                </div>
              </div>
            </ng-container>

            <div *ngIf="overflowHeaderItems.length" class="relative group shrink-0">
              <button type="button" class="px-2.5 py-2 rounded-md whitespace-nowrap text-slate-700 dark:text-slate-300 hover:text-brand-blue dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/40 flex items-center gap-1 transition">
                <span>More</span>
                <svg class="w-3.5 h-3.5 text-slate-400 group-hover:rotate-180 transition-transform duration-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
                </svg>
              </button>
              <div class="absolute right-0 top-full pt-2 w-56 hidden group-hover:block z-50">
                <div class="rounded-xl bg-white dark:bg-brand-dark/95 backdrop-blur-xl border border-slate-200 dark:border-slate-700/60 shadow-2xl py-2 transition-all animate-fadeIn">
                  <ng-container *ngFor="let item of overflowHeaderItems">
                    <a *ngIf="!item.children?.length && link(item.path, '/') as dest" [routerLink]="dest.external ? null : dest.path" [href]="dest.external ? dest.href : null" [attr.target]="dest.external ? '_blank' : null" [attr.rel]="dest.external ? 'noopener' : null" [queryParams]="dest.queryParams" [fragment]="dest.fragment" routerLinkActive="text-brand-accent bg-slate-100 dark:bg-slate-800/60 font-semibold" [routerLinkActiveOptions]="{exact: dest.path === '/'}"
                       class="block px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-brand-navy hover:text-brand-accent transition">
                      {{ item.label }}
                    </a>
                    <ng-container *ngFor="let child of visible(item.children)">
                      <a *ngIf="link(child.path, '/') as dest" [routerLink]="dest.external ? null : dest.path" [href]="dest.external ? dest.href : null" [attr.target]="dest.external ? '_blank' : null" [attr.rel]="dest.external ? 'noopener' : null" [queryParams]="dest.queryParams" [fragment]="dest.fragment" routerLinkActive="text-brand-accent bg-slate-100 dark:bg-slate-800/60"
                         class="block px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-brand-navy hover:text-brand-accent transition">
                        {{ child.label }}
                      </a>
                    </ng-container>
                  </ng-container>
                </div>
              </div>
            </div>
          </nav>

          <div class="hidden xl:flex items-center gap-2.5 shrink-0">
            <button *ngIf="site.showThemeToggle !== false" (click)="themeService.toggleTheme()" type="button"
                    [attr.aria-label]="themeService.isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'"
                    class="p-2.5 rounded-xl border border-slate-300 dark:border-slate-700/70 bg-slate-100 dark:bg-slate-800/60 text-slate-700 dark:text-slate-200 hover:border-brand-accent hover:text-brand-accent transition-all duration-200 focus:outline-none shadow-sm cursor-pointer shrink-0">
              <svg *ngIf="themeService.isDark" class="w-5 h-5 text-brand-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
              <svg *ngIf="!themeService.isDark" class="w-5 h-5 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              </svg>
            </button>

            <a *ngIf="site.showCart !== false" routerLink="/checkout" aria-label="Shopping Cart" title="View Cart & Checkout"
               class="relative p-2.5 rounded-xl border border-slate-300 dark:border-slate-700/70 bg-slate-100 dark:bg-slate-800/60 text-slate-700 dark:text-slate-200 hover:border-brand-accent hover:text-brand-accent transition-all duration-200 shadow-sm shrink-0">
              <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <span *ngIf="cartService.getTotalCount() > 0" class="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-brand-accent text-brand-dark text-[10px] font-extrabold flex items-center justify-center shadow">
                {{ cartService.getTotalCount() }}
              </span>
            </a>

            <a *ngIf="site.headerCta?.visible !== false && link(site.headerCta?.path, '/booking') as dest" [routerLink]="dest.external ? null : dest.path" [href]="dest.external ? dest.href : null" [attr.target]="dest.external ? '_blank' : null" [attr.rel]="dest.external ? 'noopener' : null" [queryParams]="dest.queryParams" [fragment]="dest.fragment"
               class="relative inline-flex items-center justify-center px-4 py-2.5 text-xs font-bold uppercase tracking-wider whitespace-nowrap shrink-0 text-brand-dark bg-gradient-to-r from-brand-accent to-brand-accentLight rounded-xl shadow-gold-glow hover:brightness-110 transition active:scale-95">
              <span>{{ site.headerCta?.label || 'Book Consultation' }}</span>
            </a>
          </div>

          <div class="flex items-center gap-2 xl:hidden shrink-0">
            <button *ngIf="site.showThemeToggle !== false" (click)="themeService.toggleTheme()" type="button" class="p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
              <svg *ngIf="themeService.isDark" class="w-5 h-5 text-brand-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
              <svg *ngIf="!themeService.isDark" class="w-5 h-5 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
            </button>
            <a *ngIf="site.showCart !== false" routerLink="/checkout" aria-label="Shopping Cart"
               class="relative p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
              <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <span *ngIf="cartService.getTotalCount() > 0" class="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-brand-accent text-brand-dark text-[10px] font-extrabold flex items-center justify-center shadow">
                {{ cartService.getTotalCount() }}
              </span>
            </a>
            <button (click)="isMobileMenuOpen = !isMobileMenuOpen" class="text-slate-700 dark:text-slate-300 hover:text-black dark:hover:text-white p-2 rounded-md focus:outline-none">
              <svg *ngIf="!isMobileMenuOpen" class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/></svg>
              <svg *ngIf="isMobileMenuOpen" class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>
        </div>
      </div>

      <div *ngIf="isMobileMenuOpen" class="xl:hidden bg-white dark:bg-brand-dark border-b border-slate-200 dark:border-slate-800 px-4 pt-3 pb-6 space-y-2 text-base shadow-xl">
        <ng-container *ngFor="let item of headerItems">
          <a *ngIf="!item.children?.length && link(item.path, '/') as dest" (click)="isMobileMenuOpen = false" [routerLink]="dest.external ? null : dest.path" [href]="dest.external ? dest.href : null" [attr.target]="dest.external ? '_blank' : null" [queryParams]="dest.queryParams" [fragment]="dest.fragment" class="block px-3 py-2 rounded-md text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800">{{ item.label }}</a>
          <ng-container *ngFor="let child of visible(item.children)">
            <a *ngIf="link(child.path, '/') as dest" (click)="isMobileMenuOpen = false" [routerLink]="dest.external ? null : dest.path" [href]="dest.external ? dest.href : null" [attr.target]="dest.external ? '_blank' : null" [queryParams]="dest.queryParams" [fragment]="dest.fragment" class="block px-3 py-2 rounded-md text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800">{{ child.label }}</a>
          </ng-container>
        </ng-container>
        <div class="pt-3" *ngIf="site.mobileCta?.visible !== false && link(site.mobileCta?.path, '/booking') as dest">
          <a (click)="isMobileMenuOpen = false" [routerLink]="dest.external ? null : dest.path" [href]="dest.external ? dest.href : null" [attr.target]="dest.external ? '_blank' : null"
             class="w-full text-center block px-4 py-3 rounded-xl bg-gradient-to-r from-brand-accent to-brand-accentLight text-brand-dark font-bold text-sm uppercase tracking-wider shadow">
            {{ site.mobileCta?.label || 'Book Consultation' }}
          </a>
        </div>
      </div>
    </header>
  `
})
export class HeaderComponent implements OnInit {
  isMobileMenuOpen = false;
  viewportWidth = typeof window !== 'undefined' ? window.innerWidth : 1536;
  site: any = {
    brandName: 'MMR',
    brandAccent: 'RISE',
    tagline: 'Mukhlesur Rahman',
    logo: 'logo.png',
    logoAlt: 'MMR Rise Official Logo',
    showCart: true,
    showThemeToggle: true,
    announcement: {
      visible: true,
      badge: 'MMR Rise Advisory',
      text: 'Direct consultations with Mukhlesur Rahman now booking for Q4 2026 & Q1 2027.',
      linkLabel: 'Reserve Your Session →',
      linkPath: '/booking'
    },
    headerCta: { visible: true, label: 'Book Consultation', path: '/booking' },
    mobileCta: { visible: true, label: 'Book Paid Consultation', path: '/booking' }
  };
  headerItems: any[] = [
    { label: 'Home', path: '/', visible: true, children: [] },
    { label: 'About', path: '', visible: true, children: [
      { label: 'About MMR Rise', path: '/about-rise', description: 'Firm Vision, Mission & Service Catalog', visible: true },
      { label: 'Mukhlesur Rahman', path: '/about-mmr', description: 'Biography & Leadership Profile', visible: true }
    ] },
    { label: 'Services', path: '/services', visible: true, children: [] },
    { label: 'TechRise', path: '/techrise', visible: true, children: [] },
    { label: 'Coaching Store', path: '/coaching-sessions', visible: true, children: [] },
    { label: 'Courses', path: '/courses', visible: true, children: [] },
    { label: 'Speaking', path: '/speaking', visible: true, children: [] },
    { label: 'Media', path: '/media', visible: true, children: [] },
    { label: 'Blog', path: '/blog', visible: true, children: [] },
    { label: 'FAQ', path: '/faq', visible: true, children: [] },
    { label: 'Contact', path: '/contact', visible: true, children: [] }
  ];

  constructor(
    public themeService: ThemeService,
    public cartService: CartService,
    private content: SiteContentService
  ) {}

  @HostListener('window:resize')
  onResize(): void {
    this.viewportWidth = window.innerWidth;
  }

  get maxDesktopNavItems(): number {
    if (this.viewportWidth >= 1536) return 11;
    if (this.viewportWidth >= 1400) return 9;
    return 7;
  }

  get primaryHeaderItems(): any[] {
    if (this.headerItems.length <= this.maxDesktopNavItems + 1) {
      return this.headerItems;
    }
    return this.headerItems.slice(0, this.maxDesktopNavItems);
  }

  get overflowHeaderItems(): any[] {
    if (this.headerItems.length <= this.maxDesktopNavItems + 1) {
      return [];
    }
    return this.headerItems.slice(this.maxDesktopNavItems);
  }

  ngOnInit(): void {
    this.content.load().subscribe((data) => {
      if (!data?.site) return;
      this.site = data.site;
      this.headerItems = this.visible(data.menus?.header || []);
    });
  }

  visible(items: any[] = []): any[] {
    return (items || []).filter((item) => item && item.visible !== false);
  }

  link(path: string | undefined, fallback: string) {
    return parseLink(path, fallback);
  }
}
