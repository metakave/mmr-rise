import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService, BlogPost } from '../../services/api.service';
import { SeoService } from '../../services/seo.service';
import { DateDisplayPipe } from '../../pipes/date-display.pipe';

@Component({
  selector: 'app-blog-list',
  standalone: true,
  imports: [CommonModule, RouterLink, DateDisplayPipe],
  template: `
    <section class="bg-white dark:bg-gradient-to-b dark:from-brand-dark dark:via-brand-navy dark:to-brand-dark py-16 border-b border-slate-200 dark:border-slate-800">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 max-w-3xl space-y-4">
        <span class="text-xs font-bold uppercase tracking-widest text-brand-accent">MMR Rise Journal</span>
        <h1 class="text-4xl sm:text-5xl font-extrabold font-cinzel text-slate-900 dark:text-white">Blog</h1>
        <p class="text-lg text-slate-600 dark:text-slate-300">Notes on leadership, coaching, and the work of building organizations people can trust.</p>
      </div>
    </section>
    <section class="py-16 bg-slate-50 dark:bg-brand-dark min-h-[50vh]">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p *ngIf="!posts.length" class="text-slate-500">No posts yet. Add one from the CMS.</p>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
          <a *ngFor="let post of posts" [routerLink]="['/blog', post.slug]" class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm hover:border-brand-accent transition">
            <img *ngIf="post.image" [src]="post.image" [alt]="post.title" class="w-full h-48 object-cover">
            <div class="p-6 space-y-2">
              <div class="text-xs font-semibold uppercase tracking-wider text-brand-accent">{{ post.date | dateDisplay }}</div>
              <h2 class="text-xl font-bold text-slate-900 dark:text-white">{{ post.title }}</h2>
              <p class="text-sm text-slate-600 dark:text-slate-300">{{ post.excerpt }}</p>
            </div>
          </a>
        </div>
      </div>
    </section>
  `
})
export class BlogListComponent implements OnInit {
  posts: BlogPost[] = [];

  constructor(private api: ApiService, private seo: SeoService) {}

  ngOnInit(): void {
    this.seo.updateMeta({
      title: 'Blog | MMR Rise',
      description: 'Notes from Mukhlesur Rahman on leadership, coaching, and organizations.',
      url: 'https://mmrrise.com/blog'
    });
    this.api.getBlogs().subscribe((posts) => this.posts = posts);
  }
}
