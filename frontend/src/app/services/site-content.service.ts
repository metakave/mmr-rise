import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpResponse } from '@angular/common/http';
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
  private etag = '';
  private loadedAt = 0;
  private pending: Observable<any> | null = null;
  private readonly ttlMs = 30000;

  constructor(private http: HttpClient) {}

  load(): Observable<any> {
    if (this.data && Date.now() - this.loadedAt < this.ttlMs) {
      return of(this.data);
    }
    if (!this.pending) {
      let headers = new HttpHeaders();
      if (this.etag) headers = headers.set('If-None-Match', this.etag);
      this.pending = this.http.get<any>('/api/site', { headers, observe: 'response' }).pipe(
        tap((response: HttpResponse<any>) => {
          if (response.status === 200 && response.body) {
            this.data = response.body;
            this.etag = response.headers.get('ETag') || this.etag;
            this.loadedAt = Date.now();
          } else if (this.data) {
            this.loadedAt = Date.now();
          }
          this.pending = null;
        }),
        map((response: HttpResponse<any>) => response.body || this.data),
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
