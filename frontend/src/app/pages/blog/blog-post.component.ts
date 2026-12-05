import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService, BlogPost } from '../../services/api.service';
import { SeoService } from '../../services/seo.service';
import { DateDisplayPipe } from '../../pipes/date-display.pipe';

@Component({
  selector: 'app-blog-post',
  standalone: true,
  imports: [CommonModule, RouterLink, DateDisplayPipe],
  template: `
    <article class="bg-white dark:bg-brand-dark py-16">
      <div class="max-w-3xl mx-auto px-4 space-y-6" *ngIf="post">
        <a routerLink="/blog" class="text-xs font-bold uppercase tracking-wider text-brand-accent">All posts</a>
        <div class="text-xs font-semibold uppercase tracking-wider text-slate-500">{{ post.date | dateDisplay }}</div>
        <h1 class="text-4xl font-extrabold font-cinzel text-slate-900 dark:text-white">{{ post.title }}</h1>
        <img *ngIf="post.image" [src]="post.image" [alt]="post.title" class="w-full rounded-2xl object-cover max-h-[420px]">
        <div class="text-base text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">{{ post.content }}</div>
      </div>
      <div class="max-w-3xl mx-auto px-4" *ngIf="missing">
        <h1 class="text-3xl font-bold text-slate-900 dark:text-white">This post is not available.</h1>
        <a routerLink="/blog" class="inline-block mt-4 text-brand-accent font-semibold">Back to the blog</a>
      </div>
    </article>
  `
})
export class BlogPostComponent implements OnInit {
  post: BlogPost | null = null;
  missing = false;

  constructor(private route: ActivatedRoute, private api: ApiService, private seo: SeoService) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const slug = params.get('slug') || '';
      this.api.getBlogs().subscribe((posts) => {
        this.post = posts.find((item) => item.slug === slug) || null;
        this.missing = !this.post;
        if (this.post) {
          this.seo.updateMeta({
            title: `${this.post.title} | MMR Rise`,
            description: this.post.excerpt || this.post.title,
            url: `https://mmrrise.com/blog/${this.post.slug}`
          });
          this.api.trackBlogView(this.post.slug).subscribe((result) => {
            if (this.post && result?.views != null) this.post.views = result.views;
          });
        }
      });
    });
  }
}
