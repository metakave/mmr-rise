import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { SiteContentService } from '../../services/site-content.service';
import { CmsBlocksComponent } from '../../components/cms-blocks/cms-blocks.component';
import { SeoService } from '../../services/seo.service';

@Component({
  selector: 'app-block-page',
  standalone: true,
  imports: [CommonModule, CmsBlocksComponent],
  template: `
    <app-cms-blocks *ngIf="page" [blocks]="page.blocks"></app-cms-blocks>
    <app-cms-blocks *ngIf="page" [blocks]="page.extraBlocks"></app-cms-blocks>
  `
})
export class BlockPageComponent implements OnInit {
  page: any = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private site: SiteContentService,
    private seo: SeoService
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const slug = params.get('slug') || '';
      this.site.page(slug).subscribe((page) => {
        if (!page || page.layout === 'built-in') {
          this.router.navigateByUrl('/');
          return;
        }
        this.page = page;
        this.seo.updateMeta({
          title: page.seoTitle || 'MMR Rise',
          description: page.seoDescription || 'MMR Rise',
          url: `https://mmrrise.com/${slug}`
        });
      });
    });
  }
}
