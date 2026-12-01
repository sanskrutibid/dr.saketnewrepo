import { Injectable, Inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class CanonicalService {
  private readonly baseUrl = 'https://drsaketmundhada.com';
  private started = false;

  // Duplicate URLs -> the one URL Google should index
  private readonly canonicalOverrides: Record<string, string> = {
    '/home': '/',

    // old category URLs (they redirect, listed here as a safety net)
    '/knee': '/knee-replacement-in-nagpur',
    '/shoulder': '/shoulder-replacement-in-nagpur',
    '/hip': '/total-hip-replacement-in-nagpur',
    '/regenerative': '/prp-therapy-in-nagpur',
    '/other-services': '/fracture-and-trauma-treatment-in-nagpur'
  };

  constructor(private router: Router, @Inject(DOCUMENT) private doc: Document) {}

  init(): void {
    if (this.started) return; // avoid duplicate subscriptions
    this.started = true;

    this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe(e => this.setCanonical(e.urlAfterRedirects));
  }

  private setCanonical(rawUrl: string): void {
    // remove query string and #fragment
    let path = rawUrl.split('?')[0].split('#')[0].toLowerCase();

    // remove trailing slash (except for home page)
    if (path.length > 1 && path.endsWith('/')) {
      path = path.slice(0, -1);
    }

    // /location/knee-replacement-specialist-xxx is a duplicate of /knee-replacement-specialist-xxx
    // (the /location page itself is left alone)
    if (path.startsWith('/location/')) {
      path = path.replace('/location', '');
    }

    // duplicate pages -> their main URL
    if (this.canonicalOverrides[path]) {
      path = this.canonicalOverrides[path];
    }

    const url = this.baseUrl + path; // home becomes https://drsaketmundhada.com/

    // remove any extra canonical tags, keep/create exactly one
    const existing = Array.from(
      this.doc.querySelectorAll<HTMLLinkElement>("link[rel='canonical']")
    );
    existing.slice(1).forEach(el => el.remove());

    const link: HTMLLinkElement = existing[0] ?? this.doc.createElement('link');
    link.setAttribute('rel', 'canonical');
    link.setAttribute('href', url);

    if (!existing[0]) {
      this.doc.head.appendChild(link);
    }
  }
}