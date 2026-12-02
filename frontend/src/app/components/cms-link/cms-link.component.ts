import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { parseLink } from '../../services/site-content.service';

@Component({
  selector: 'app-cms-link',
  standalone: true,
  imports: [CommonModule, RouterLink],
  host: { style: 'display: contents' },
  template: `
    <a *ngIf="dest.external" [href]="dest.href" [class]="className" target="_blank" rel="noopener">{{ label }}</a>
    <a *ngIf="!dest.external" [routerLink]="dest.path" [queryParams]="dest.queryParams" [fragment]="dest.fragment" [class]="className">{{ label }}</a>
  `
})
export class CmsLinkComponent {
  @Input() path = '/';
  @Input() fallback = '/';
  @Input() label = '';
  @Input() className = '';

  get dest() {
    return parseLink(this.path, this.fallback);
  }
}
