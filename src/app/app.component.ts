import { Component, Inject, PLATFORM_ID, afterNextRender } from '@angular/core';
import { RouterModule, RouterOutlet } from '@angular/router';
import { FooterComponent } from "./footer/footer.component";
import { HeaderComponent } from "./header/header.component";
import { Router, NavigationEnd } from '@angular/router';
import { HeadDetailsComponent } from "./head-details/head-details.component";
import { MessagerComponent } from "./messager/messager.component";
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { CanonicalService } from './canonical.service';
import { SeoService } from './services/seo.service';
import { SchemaService } from './services/schema.service';
import { ConsultPopupComponent } from './consult-popup/consult-popup.component';


@Component({
  selector: 'app-root',
  imports: [CommonModule, RouterModule, RouterOutlet, FooterComponent, HeaderComponent, HeadDetailsComponent, MessagerComponent, ConsultPopupComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'Dr.Saket';

  // The footer is part of the prerendered HTML, so it is always rendered.
  showFooter = true;

  // true only on /digital-card: the page then shows ONLY the card
  // (no header, top bar, footer, messager or consult popup).
  isCardPage = false;

  // Book an Appointment popup: only on Home (/) and About (/about).
  // It is re-created on each visit to these pages, so it opens by itself there.
  showPopup = false;

  constructor(
    private router: Router,
    private canonical: CanonicalService,
    private seoService: SeoService,
    private schema: SchemaService,
    @Inject(PLATFORM_ID) private platformId: object
  ) {
    this.canonical.init();
    this.schema.init();

    // Direct open of /digital-card in a new tab: decide before the first paint,
    // so the header does not flash for a moment.
    if (isPlatformBrowser(this.platformId)) {
      this.isCardPage = this.isCardUrl(window.location.pathname);
    }

    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.isCardPage = this.isCardUrl(event.urlAfterRedirects);

        // destroy the popup first, then create it again only on Home / About
        if (isPlatformBrowser(this.platformId)) {
          this.showPopup = false;
          const allowPopup = this.isPopupUrl(event.urlAfterRedirects);
          setTimeout(() => { this.showPopup = allowPopup; }, 0);
        }
      }
      if (event instanceof NavigationEnd && isPlatformBrowser(this.platformId)) {
        window.scrollTo(0, 0);
      }
    });

    // Reveal-on-scroll runs in the browser only (it needs the real page).
    afterNextRender(() => {
      import('aos').then(m => {
        const AOS: any = (m as any).default ?? m;
        AOS.init({
          duration: 2000,
          easing: 'ease-in-out',
          once: true
        });
      });
    });
  }

  // "/digital-card", "/digital-card/", "/digital-card?x=1" and "/digital-card#a" all count
  private isCardUrl(url: string): boolean {
    return this.cleanPath(url) === '/digital-card';
  }

  // Home ("/" becomes "" after cleaning) and About only
  private isPopupUrl(url: string): boolean {
    const path = this.cleanPath(url);
    return path === '' || path === '/about';
  }

  // removes ?query, #fragment and trailing slash
  private cleanPath(url: string): string {
    return (url || '').split(/[?#]/)[0].replace(/\/+$/, '');
  }
}