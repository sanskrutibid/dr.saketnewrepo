
import { Injectable, Inject, OnDestroy } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { Router, NavigationEnd } from '@angular/router';
import { filter, Subscription } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CanonicalService implements OnDestroy {

  private readonly baseUrl = 'https://drsaketmundhada.com';

  private started = false;
  private routerSubscription?: Subscription;

  /**
   * Duplicate URLs -> Main canonical URLs
   */
  private readonly canonicalOverrides: Record<string, string> = {
    '/home': '/',

    '/knee': '/knee-replacement-in-nagpur',

    '/shoulder': '/shoulder-replacement-in-nagpur',

    '/hip': '/total-hip-replacement-in-nagpur',

    '/regenerative': '/prp-therapy-in-nagpur',

    '/other-services': '/fracture-and-trauma-treatment-in-nagpur'
  };

  /**
   * Permanently removed unrelated legacy URLs.
   * These must also return HTTP 410 from the server.
   */
  private readonly invalidLegacyPaths = new Set<string>([
    '/keshavam-city-7',
    '/keshavam-city-9',
    '/keshavam-city-10',
    '/vraj',
    '/ayodhya',
    '/location/plots-in-nagpur'
  ]);

  constructor(
    private router: Router,
    @Inject(DOCUMENT) private doc: Document
  ) {}

  /**
   * Initialize canonical URL handling.
   */
  init(): void {

    if (this.started) {
      return;
    }

    this.started = true;

    // Set canonical for current route.
    this.setCanonical(this.router.url);

    // Update canonical whenever Angular route changes.
    this.routerSubscription = this.router.events
      .pipe(
        filter(
          (event): event is NavigationEnd =>
            event instanceof NavigationEnd
        )
      )
      .subscribe(event => {
        this.setCanonical(event.urlAfterRedirects);
      });

  }

  /**
   * Normalize URL path.
   */
  private normalizePath(rawUrl: string): string {

    let path = rawUrl
      .split('?')[0]
      .split('#')[0]
      .toLowerCase();

    if (!path.startsWith('/')) {
      path = '/' + path;
    }

    // Remove trailing slash except homepage.
    if (path.length > 1 && path.endsWith('/')) {
      path = path.slice(0, -1);
    }

    return path;
  }

  /**
   * Update canonical URL.
   */
  private setCanonical(rawUrl: string): void {

    let path = this.normalizePath(rawUrl);

    // Do not assign a Saket canonical to known unrelated legacy URLs.
    if (this.invalidLegacyPaths.has(path)) {
      this.removeCanonical();
      return;
    }

    // Apply configured canonical overrides.
    if (this.canonicalOverrides[path]) {
      path = this.canonicalOverrides[path];
    }

    // Normalize location specialist URLs.
    if (path.startsWith('/location/') && path.includes('specialist')) {
      path = path.replace('/location', '');
    }

    const canonicalUrl = `${this.baseUrl}${path}`;

    // Find existing canonical tags.
    const canonicalTags = Array.from(
      this.doc.querySelectorAll<HTMLLinkElement>(
        'link[rel="canonical"]'
      )
    );

    // Keep only one canonical tag.
    canonicalTags
      .slice(1)
      .forEach(tag => tag.remove());

    // Use existing tag or create a new one.
    const canonicalLink =
      canonicalTags[0] ??
      this.doc.createElement('link');

    canonicalLink.setAttribute('rel', 'canonical');
    canonicalLink.setAttribute('href', canonicalUrl);

    // Add canonical if it does not exist.
    if (canonicalTags.length === 0) {
      this.doc.head.appendChild(canonicalLink);
    }

  }

  /**
   * Remove canonical from known invalid legacy URLs.
   */
  private removeCanonical(): void {

    this.doc
      .querySelectorAll('link[rel="canonical"]')
      .forEach(tag => tag.remove());

  }

  /**
   * Unsubscribe when service is destroyed.
   */
  ngOnDestroy(): void {

    this.routerSubscription?.unsubscribe();

  }

}
