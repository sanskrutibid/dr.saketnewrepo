import { CommonModule } from '@angular/common';
import { Component, HostListener, OnDestroy } from '@angular/core';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { filter, Subscription } from 'rxjs';
import {
  KNEE_SLUGS,
  SHOULDER_SLUGS,
  HIP_SLUGS,
  OTHER_SERVICE_SLUGS,
  REGENERATIVE_SLUGS
} from '../service-slugs';

@Component({
  selector: 'app-header',
  imports: [CommonModule, RouterModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css'
})
export class HeaderComponent implements OnDestroy {
  servicesOpen = false;

  private navSub: Subscription;

  // Pages that belong to the "Services" menu.
  private readonly servicePaths = [
    '/services',
    '/knee',
    '/shoulder',
    '/hip',
    '/regenerative',
    '/other-services',
    ...KNEE_SLUGS.map(s => '/' + s),
    ...SHOULDER_SLUGS.map(s => '/' + s),
    ...HIP_SLUGS.map(s => '/' + s),
    ...OTHER_SERVICE_SLUGS.map(s => '/' + s),
    ...REGENERATIVE_SLUGS.map(s => '/' + s)
  ];

  constructor(private router: Router) {
    this.navSub = this.router.events
      .pipe(filter(e => e instanceof NavigationEnd))
      .subscribe(() => {
        this.servicesOpen = this.isOnServicesPage;
      });
  }

  ngOnDestroy(): void {
    this.navSub?.unsubscribe();
  }

  get isOnServicesPage(): boolean {
    const path = this.router.url.split('?')[0].split('#')[0];
    return path === '/services';
  }

  get isServicesActive(): boolean {
    const path = this.router.url.split('?')[0].split('#')[0];
    return this.servicePaths.some(p => path === p || path.startsWith(p + '/'));
  }

  private get isDesktopHover(): boolean {
    return (
      typeof window !== 'undefined' &&
      window.innerWidth >= 992 &&
      window.matchMedia('(hover: hover)').matches
    );
  }

  onServicesEnter(): void {
    if (this.isDesktopHover) {
      this.servicesOpen = true;
    }
  }

  onServicesLeave(): void {
    if (this.isDesktopHover && !this.isOnServicesPage) {
      this.servicesOpen = false;
    }
  }

  toggleServices(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    if (this.isOnServicesPage) {
      this.servicesOpen = true;
      return;
    }
    this.servicesOpen = !this.servicesOpen;
  }

  closeDropdown(): void {
    if (!this.isOnServicesPage) {
      this.servicesOpen = false;
    }
    if (typeof document !== 'undefined') {
      document.getElementById('navbarNav')?.classList.remove('show');
    }
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    const target = event.target as HTMLElement | null;
    if (
      this.servicesOpen &&
      !this.isOnServicesPage &&
      target &&
      !target.closest('.services-item')
    ) {
      this.servicesOpen = false;
    }
  }
}