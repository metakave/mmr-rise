import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CmsLinkComponent } from '../cms-link/cms-link.component';

@Component({
  selector: 'app-cms-blocks',
  standalone: true,
  imports: [CommonModule, CmsLinkComponent],
  template: `
    <ng-container *ngFor="let block of blocks || []">
      <section *ngIf="block.type === 'hero'" class="bg-white dark:bg-brand-dark border-b border-slate-200 dark:border-slate-800 py-16">
        <div class="max-w-5xl mx-auto px-4 space-y-4">
          <span *ngIf="block.eyebrow" class="text-xs font-bold uppercase tracking-widest text-brand-accent">{{ block.eyebrow }}</span>
          <h2 class="text-4xl font-extrabold font-cinzel text-slate-900 dark:text-white">{{ block.title }}</h2>
          <p *ngIf="block.text" class="text-lg text-slate-600 dark:text-slate-300">{{ block.text }}</p>
          <img *ngIf="block.image" [src]="block.image" [alt]="block.alt || block.title" class="max-w-sm rounded-2xl">
          <div class="flex flex-wrap gap-3">
            <app-cms-link *ngFor="let button of block.buttons || []; let i = index" [path]="button.path" [label]="button.label"
              [className]="i % 2 === 0
                ? 'px-6 py-3 rounded-xl bg-gradient-to-r from-brand-accent to-brand-accentLight text-brand-dark font-bold text-xs uppercase tracking-wider shadow-gold-glow'
                : 'px-6 py-3 rounded-xl bg-brand-blue hover:bg-brand-blueLight text-white font-semibold text-xs uppercase tracking-wider shadow-blue-glow'"></app-cms-link>
          </div>
        </div>
      </section>

      <section *ngIf="block.type === 'text'" class="py-14 bg-white dark:bg-brand-dark">
        <div class="max-w-3xl mx-auto px-4 space-y-3">
          <h2 class="text-3xl font-extrabold font-cinzel text-slate-900 dark:text-white">{{ block.title }}</h2>
          <p class="text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">{{ block.body || block.text }}</p>
        </div>
      </section>

      <section *ngIf="block.type === 'cards'" class="py-14 bg-slate-50 dark:bg-brand-dark">
        <div class="max-w-6xl mx-auto px-4">
          <h2 *ngIf="block.title" class="text-3xl font-extrabold font-cinzel text-slate-900 dark:text-white mb-8">{{ block.title }}</h2>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div *ngFor="let card of block.items || []" class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-2">
              <h3 class="font-bold text-slate-900 dark:text-white">{{ card.title }}</h3>
              <p class="text-sm text-slate-600 dark:text-slate-300">{{ card.text || card.description }}</p>
            </div>
          </div>
        </div>
      </section>

      <section *ngIf="block.type === 'stats'" class="py-10 bg-white dark:bg-brand-navy border-y border-slate-200 dark:border-slate-800">
        <div class="max-w-6xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div *ngFor="let stat of block.items || []">
            <div class="text-3xl font-extrabold font-cinzel text-slate-900 dark:text-white">{{ stat.value }}</div>
            <div class="text-sm text-brand-accent">{{ stat.label }}</div>
          </div>
        </div>
      </section>

      <section *ngIf="block.type === 'cta'" class="py-14 bg-white dark:bg-brand-dark">
        <div class="max-w-3xl mx-auto px-4 text-center space-y-4">
          <h2 class="text-3xl font-extrabold text-slate-900 dark:text-white">{{ block.title }}</h2>
          <p class="text-slate-600 dark:text-slate-300">{{ block.text }}</p>
          <div class="flex flex-wrap justify-center gap-3">
            <app-cms-link *ngFor="let button of block.buttons || []; let i = index" [path]="button.path" [label]="button.label"
              [className]="i % 2 === 0
                ? 'px-6 py-3 rounded-xl bg-gradient-to-r from-brand-accent to-brand-accentLight text-brand-dark font-bold text-xs uppercase tracking-wider shadow-gold-glow'
                : 'px-6 py-3 rounded-xl bg-brand-blue hover:bg-brand-blueLight text-white font-semibold text-xs uppercase tracking-wider shadow-blue-glow'"></app-cms-link>
          </div>
        </div>
      </section>

      <section *ngIf="block.type === 'image'" class="py-10 bg-white dark:bg-brand-dark">
        <figure class="max-w-3xl mx-auto px-4 text-center">
          <img *ngIf="block.src || block.image" [src]="block.src || block.image" [alt]="block.alt || ''" class="w-full rounded-2xl">
          <figcaption *ngIf="block.caption" class="text-sm text-slate-500 mt-3">{{ block.caption }}</figcaption>
        </figure>
      </section>
    </ng-container>
  `
})
export class CmsBlocksComponent {
  @Input() blocks: any[] | null = [];
}
