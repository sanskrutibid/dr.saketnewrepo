import { Directive, ElementRef, Input, OnDestroy, OnInit, TemplateRef, ViewContainerRef } from '@angular/core';
import AOS from 'aos';

/* 1) <img> aur <iframe> automatically lazy.
      Upar ki (hero) image pe data-eager lagao to wo lazy nahi hogi. */
@Directive({
  selector: 'img:not([data-eager]), iframe:not([data-eager])',
  standalone: true,
})
export class AutoLazyDirective {
  constructor(el: ElementRef<HTMLElement>) {
    const node = el.nativeElement;
    node.setAttribute('loading', 'lazy');
    if (node.tagName === 'IMG') node.setAttribute('decoding', 'async');
  }
}

/* 2) Section tabhi render hoga jab user scroll karke paas pahunche.
      Use: <section *appLazy> ... </section> */
@Directive({
  selector: '[appLazy]',
  standalone: true,
})
export class LazySectionDirective implements OnInit, OnDestroy {
  @Input() appLazyMargin = '300px';

  private observer?: IntersectionObserver;
  private holder?: HTMLElement;

  constructor(private tpl: TemplateRef<unknown>, private vcr: ViewContainerRef) {}

  ngOnInit() {
    this.holder = document.createElement('div');
    this.holder.style.minHeight = '300px';
    const anchor = this.vcr.element.nativeElement as Node;
    anchor.parentNode?.insertBefore(this.holder, anchor.nextSibling);

    this.observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          this.vcr.createEmbeddedView(this.tpl);
          this.holder?.remove();
          this.observer?.disconnect();
          // naye elements pe AOS animation chalu karne ke liye
          setTimeout(() => AOS.refreshHard(), 50);
        }
      },
      { rootMargin: this.appLazyMargin },
    );
    this.observer.observe(this.holder);
  }

  ngOnDestroy() {
    this.observer?.disconnect();
    this.holder?.remove();
  }
}

export const LAZY_LOAD = [AutoLazyDirective, LazySectionDirective] as const;