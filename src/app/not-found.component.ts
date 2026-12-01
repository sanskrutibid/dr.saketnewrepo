// src/app/not-found/not-found.component.ts
import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';

/**
 * Shown when a user navigates inside the app to a route that does not exist
 * (the '**' route in app.routes.ts). Direct visits to unknown URLs are handled
 * by Apache (.htaccess -> /404.html with a real 404 status).
 */
@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <section class="container text-center py-5 my-5">
      <p class="display-1 fw-bold text-danger mb-0">404</p>
      <h1 class="h3 mb-3">Page not found</h1>
      <p class="text-muted mb-4">
        Sorry, the page you are looking for does not exist or has been moved.
      </p>

      <div class="mb-4">
        <a routerLink="/" class="btn btn-danger m-1">Go to Home</a>
        <a routerLink="/knee-replacement-in-nagpur" class="btn btn-outline-danger m-1">Knee</a>
        <a routerLink="/total-hip-replacement-in-nagpur" class="btn btn-outline-danger m-1">Hip</a>
        <a routerLink="/shoulder-replacement-in-nagpur" class="btn btn-outline-danger m-1">Shoulder</a>
        <a routerLink="/contact" class="btn btn-outline-danger m-1">Contact</a>
      </div>

      <p class="mb-0">
        Need help? Call
        <a href="tel:+918518881929" class="text-danger fw-semibold">+91 85188 81929</a>
      </p>
    </section>
  `
})
export class NotFoundComponent implements OnInit, OnDestroy {
  private meta = inject(Meta);
  private title = inject(Title);

  ngOnInit(): void {
    this.title.setTitle('Page Not Found | Dr. Saket Mundhada');
    this.meta.updateTag({ name: 'robots', content: 'noindex, nofollow' });
  }

  ngOnDestroy(): void {
    // restore the normal robots value when leaving the 404 page
    this.meta.updateTag({ name: 'robots', content: 'index, follow' });
  }
}