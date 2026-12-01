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


@Component({
  selector: 'app-root',
  imports: [CommonModule, RouterModule, RouterOutlet, FooterComponent, HeaderComponent, HeadDetailsComponent, MessagerComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'Dr.Saket';

  // The footer is part of the prerendered HTML, so it is always rendered.
  showFooter = true;

  constructor(
    private router: Router,
    private canonical: CanonicalService,
    private seoService: SeoService,
    private schema: SchemaService,
    @Inject(PLATFORM_ID) private platformId: object
  ) {
    this.canonical.init();
    this.schema.init();

    this.router.events.subscribe((event) => {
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
}
