import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map, shareReplay, tap } from 'rxjs/operators';

export interface CmsLink {
  external: boolean;
  href: string;
  path: string;
  queryParams: Record<string, string>;
  fragment?: string;
}

export function parseLink(raw: string | undefined, fallback = '/'): CmsLink {
  const value = (raw || fallback || '/').trim();
  const external = /^(https?:|mailto:|tel:)/i.test(value);
  if (external) {
    return { external: true, href: value, path: value, queryParams: {} };
  }
  const hashAt = value.indexOf('#');
  const fragment = hashAt >= 0 ? value.slice(hashAt + 1) : undefined;
  const beforeHash = hashAt >= 0 ? value.slice(0, hashAt) : value;
  const queryAt = beforeHash.indexOf('?');
  const path = (queryAt >= 0 ? beforeHash.slice(0, queryAt) : beforeHash) || '/';
  const queryParams: Record<string, string> = {};
  if (queryAt >= 0) {
    new URLSearchParams(beforeHash.slice(queryAt + 1)).forEach((item, key) => {
      queryParams[key] = item;
    });
  }
  return { external: false, href: value, path, queryParams, fragment };
}

@Injectable({
  providedIn: 'root'
})
export class SiteContentService {
  private data: any = null;
  private loadedAt = 0;
  private pending: Observable<any> | null = null;

  constructor(private http: HttpClient) {}

  load(): Observable<any> {
    if (this.data && Date.now() - this.loadedAt < 8000) {
      return of(this.data);
    }
    if (!this.pending) {
      this.pending = this.http.get<any>('/api/site').pipe(
        tap((data) => {
          this.data = data;
          this.loadedAt = Date.now();
          this.pending = null;
        }),
        catchError(() => {
          this.pending = null;
          return of(this.data);
        }),
        shareReplay(1)
      );
    }
    return this.pending;
  }

  page(slug: string): Observable<any> {
    return this.load().pipe(map((data) => data?.pages?.[slug] || null));
  }

  get snapshot(): any {
    return this.data;
  }
}
