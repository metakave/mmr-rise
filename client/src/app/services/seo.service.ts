import { Injectable, Inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { Meta, Title } from '@angular/platform-browser';

@Injectable({
  providedIn: 'root'
})
export class SeoService {
  private readonly scriptId = 'mmr-dynamic-jsonld';

  constructor(
    private titleService: Title,
    private metaService: Meta,
    @Inject(DOCUMENT) private document: Document
  ) {}

  updateMeta(config: {
    title: string;
    description: string;
    url?: string;
    jsonLd?: Record<string, any>;
  }): void {
    this.titleService.setTitle(config.title);
    this.metaService.updateTag({ name: 'description', content: config.description });
    this.metaService.updateTag({ property: 'og:title', content: config.title });
    this.metaService.updateTag({ property: 'og:description', content: config.description });
    if (config.url) {
      this.metaService.updateTag({ property: 'og:url', content: config.url });
    }

    if (config.jsonLd) {
      this.setJsonLd(config.jsonLd);
    }
  }

  setJsonLd(schema: Record<string, any>): void {
    const existing = this.document.getElementById(this.scriptId);
    if (existing) {
      existing.remove();
    }
    const script = this.document.createElement('script');
    script.id = this.scriptId;
    script.type = 'application/ld+json';
    script.text = JSON.stringify(schema);
    this.document.head.appendChild(script);
  }
}
