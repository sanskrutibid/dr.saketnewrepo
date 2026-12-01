import { Injectable, NgZone } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ImageTooltipService {

  private initialized = false;

  constructor(private zone: NgZone) {
    this.initialize();
  }

  private initialize(): void {
    if (this.initialized || typeof document === 'undefined') {
      return;
    }

    this.initialized = true;

    this.zone.runOutsideAngular(() => {

      /*
       * Prevent the browser's native image tooltip.
       *
       * ALT is NEVER changed.
       * Existing image content is NEVER changed.
       */
      document.addEventListener(
        'mouseover',
        (event: MouseEvent) => {
          const target = event.target as HTMLElement | null;

          if (!target) {
            return;
          }

          const image = target.closest('img') as HTMLImageElement | null;

          if (!image) {
            return;
          }

          this.hideNativeTooltip(image);
        },
        true
      );

      document.addEventListener(
        'mouseenter',
        (event: MouseEvent) => {
          const target = event.target as HTMLElement | null;

          if (!target) {
            return;
          }

          const image = target.closest('img') as HTMLImageElement | null;

          if (!image) {
            return;
          }

          this.hideNativeTooltip(image);
        },
        true
      );

      /*
       * Also handle dynamically created images.
       */
      const observer = new MutationObserver(() => {
        document.querySelectorAll('img[title]').forEach((image) => {
          this.prepareImage(image as HTMLImageElement);
        });
      });

      observer.observe(document.body, {
        childList: true,
        subtree: true
      });

      /*
       * Process images already on the page.
       */
      document.querySelectorAll('img[title]').forEach((image) => {
        this.prepareImage(image as HTMLImageElement);
      });
    });
  }

  private prepareImage(image: HTMLImageElement): void {

    if (image.dataset['tooltipPrepared'] === 'true') {
      return;
    }

    image.dataset['tooltipPrepared'] = 'true';

    const title = image.getAttribute('title');

    if (!title) {
      return;
    }

    /*
     * Store the title without deleting ALT.
     */
    image.dataset['seoTitle'] = title;

    /*
     * Browser tooltip prevention.
     */
    image.addEventListener(
      'mouseenter',
      () => {
        this.hideNativeTooltip(image);
      },
      true
    );
  }

  private hideNativeTooltip(image: HTMLImageElement): void {

    const title = image.getAttribute('title');

    if (title) {
      /*
       * Preserve title value.
       */
      image.dataset['seoTitle'] = title;

      /*
       * Remove only while hovering.
       * ALT remains completely untouched.
       */
      image.removeAttribute('title');

      /*
       * Restore after the browser has left the hover state.
       */
      setTimeout(() => {
        if (
          !image.matches(':hover') &&
          !image.hasAttribute('title')
        ) {
          const savedTitle = image.dataset['seoTitle'];

          if (savedTitle) {
            image.setAttribute('title', savedTitle);
          }
        }
      }, 50);
    }
  }
}