import { bootstrapApplication } from '@angular/platform-browser';

import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';

/*
 * Disable the native browser tooltip on all images globally.
 *
 * IMPORTANT:
 * - ALT text is NOT changed.
 * - Image src is NOT changed.
 * - Existing image HTML is NOT changed.
 * - Applies to images on every Angular route/page.
 */
if (typeof document !== 'undefined') {

  const style = document.createElement('style');

  style.textContent = `
    /*
     * Native browser tooltip comes from the title attribute.
     * Hide the title attribute only while the image is being hovered.
     */
    img[title] {
      /* handled by the global mouse events below */
    }
  `;

  document.head.appendChild(style);

  /*
   * Capture mouse entering any image anywhere in the application.
   */
  document.addEventListener(
    'mouseover',
    (event: MouseEvent) => {

      const target = event.target as HTMLElement | null;

      if (!target) {
        return;
      }

      const img = target.closest('img') as HTMLImageElement | null;

      if (!img || !img.hasAttribute('title')) {
        return;
      }

      /*
       * Save the original title.
       */
      if (!img.dataset['savedTitle']) {
        img.dataset['savedTitle'] = img.getAttribute('title') || '';
      }

      /*
       * Remove title while hovering.
       * ALT remains completely untouched.
       */
      img.removeAttribute('title');
    },
    true
  );

  /*
   * Restore the title after leaving the image.
   */
  document.addEventListener(
    'mouseout',
    (event: MouseEvent) => {

      const target = event.target as HTMLElement | null;

      if (!target) {
        return;
      }

      const img = target.closest('img') as HTMLImageElement | null;

      if (!img) {
        return;
      }

      const savedTitle = img.dataset['savedTitle'];

      if (savedTitle !== undefined) {

        /*
         * Restore original title.
         */
        img.setAttribute('title', savedTitle);

        delete img.dataset['savedTitle'];
      }
    },
    true
  );
}

bootstrapApplication(AppComponent, appConfig)
  .catch((err) => console.error(err));