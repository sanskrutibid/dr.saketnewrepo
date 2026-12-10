import {
  Component, DestroyRef, ElementRef, Inject, PLATFORM_ID, ViewChild,
  afterNextRender, inject, signal
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NavigationEnd, Router } from '@angular/router';

@Component({
  selector: 'app-consult-popup',
  imports: [FormsModule],
  templateUrl: './consult-popup.component.html',
  styleUrl: './consult-popup.component.css'
})
export class ConsultPopupComponent {
  // ---- settings you can change ----
  private readonly whatsappNumber = '918518881929';   // form details are sent to this WhatsApp number
  private readonly autoOpenMs = 1000;                 // popup opens by itself 1 s after EVERY page loads / opens
  private readonly oncePerVisit = false;             // false = opens on every page load / reload, true = only once per visit
  private readonly exitMinTimeMs = 5000;              // exit popup only after 5 s on the site
  private readonly attentionAfterMs = 20000;          // floating button pulses after 20 s
  private readonly hiddenOnRoutes = ['/appointment']; // no popup / button on these pages

  treatments = [
    'Knee replacement', 'Hip replacement', 'Shoulder surgery',
    'ACL and sports injury', 'Fracture and trauma', 'PRP therapy', 'Other'
  ];

  open = signal(false);
  closing = signal(false);
  sent = signal(false);
  attention = signal(false);
  hideAll = signal(false);

  name = '';
  phone = '';
  treatment = '';
  error = signal('');

  @ViewChild('nameInput') nameInput?: ElementRef<HTMLInputElement>;

  private router = inject(Router);
  private destroyRef = inject(DestroyRef);
  private startedAt = 0;

  constructor(@Inject(PLATFORM_ID) private platformId: object) {
    // The popup is created fresh on every page (see app.component), so it
    // must already know the current page when it starts.
    this.hideAll.set(this.isHiddenRoute(this.router.url));

    const sub = this.router.events.subscribe(e => {
      if (e instanceof NavigationEnd) {
        this.hideAll.set(this.isHiddenRoute(e.urlAfterRedirects));
      }
    });
    this.destroyRef.onDestroy(() => sub.unsubscribe());

    // If the popup is removed while it is open, give the page its scrolling back.
    this.destroyRef.onDestroy(() => {
      if (isPlatformBrowser(this.platformId)) document.body.style.overflow = '';
    });

    // Browser only, so prerender / SSR is not affected.
    afterNextRender(() => {
      this.startedAt = Date.now();

      // Auto popup: on EVERY page (except hiddenOnRoutes), 1 s after the page opens.
      const auto = setTimeout(() => {
        if (this.open() || this.hideAll()) return;
        if (this.oncePerVisit && this.seen('consultAutoShown')) return;
        this.mark('consultAutoShown');
        this.mark('consultExitShown'); // do not show the exit popup again in this visit
        this.openPopup();
      }, this.autoOpenMs);
      this.destroyRef.onDestroy(() => clearTimeout(auto));

      // Exit intent (desktop mouse only): mouse leaves through the top of the window.
      const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
      if (canHover) {
        const onLeave = (e: MouseEvent) => {
          if (e.relatedTarget || e.clientY > 0) return;
          if (Date.now() - this.startedAt < this.exitMinTimeMs) return;
          if (this.open() || this.hideAll()) return;
          if (this.seen('consultExitShown')) return;
          this.mark('consultExitShown');
          this.openPopup();
        };
        document.addEventListener('mouseout', onLeave);
        this.destroyRef.onDestroy(() => document.removeEventListener('mouseout', onLeave));
      }

      // Phone / tablet: no exit intent, so the floating button starts to pulse instead.
      const t = setTimeout(() => this.attention.set(true), this.attentionAfterMs);
      this.destroyRef.onDestroy(() => clearTimeout(t));

      const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && this.open()) this.close(); };
      document.addEventListener('keydown', onKey);
      this.destroyRef.onDestroy(() => document.removeEventListener('keydown', onKey));
    });
  }

  openPopup(): void {
    this.sent.set(false);
    this.error.set('');
    this.closing.set(false);
    this.open.set(true);
    this.attention.set(false);
    if (isPlatformBrowser(this.platformId)) {
      document.body.style.overflow = 'hidden';
      setTimeout(() => this.nameInput?.nativeElement.focus(), 150);
    }
  }

  close(): void {
    this.closing.set(true);
    setTimeout(() => {
      this.open.set(false);
      this.closing.set(false);
      if (isPlatformBrowser(this.platformId)) document.body.style.overflow = '';
    }, 220);
  }

  submit(): void {
    const name = this.name.trim();
    const phone = this.phone.replace(/[\s-]/g, '').replace(/^(\+91|91|0)/, '');

    if (name.length < 2) { this.error.set('Enter your full name.'); return; }
    if (!/^[6-9]\d{9}$/.test(phone)) { this.error.set('Enter a valid 10-digit mobile number.'); return; }
    this.error.set('');

    const msg =
      `Hello Dr. Saket Mundhada, I would like to book a consultation.\n` +
      `Name: ${name}\nPhone: ${phone}\n` +
      (this.treatment ? `Treatment: ${this.treatment}\n` : '');

    // TODO (optional): also send the same data to your backend / email API here.
    window.open(`https://wa.me/${this.whatsappNumber}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');

    this.sent.set(true);
    this.name = this.phone = this.treatment = '';
  }

  private isHiddenRoute(url: string): boolean {
    return this.hiddenOnRoutes.some(r => (url || '').startsWith(r));
  }

  private seen(key: string): boolean {
    try { return !!sessionStorage.getItem(key); } catch { return false; }
  }
  private mark(key: string): void {
    try { sessionStorage.setItem(key, '1'); } catch { /* storage blocked */ }
  }
}