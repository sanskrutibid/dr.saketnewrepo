import { RenderMode, ServerRoute } from '@angular/ssr';
import { BLOG_POSTS } from './blog/blog.data';

/**
 * Every page is prerendered at build time, so each HTML file already contains
 * its headings and text (crawlers and AI assistants do not need to run scripts).
 */
export const serverRoutes: ServerRoute[] = [
  // Blog guides live at /blog/<slug> (e.g. /blog/knee-replacement-guide)
  {
    path: 'blog/:slug',
    renderMode: RenderMode.Prerender,
    async getPrerenderParams() {
      return BLOG_POSTS.map(post => ({ slug: post.slug }));
    }
  },
  // Old /<slug> addresses are 301-redirected by Apache to /blog/<slug>;
  // inside the app they just redirect.
  { path: ':slug', renderMode: RenderMode.Client },
  { path: '404', renderMode: RenderMode.Prerender },
  { path: '**', renderMode: RenderMode.Prerender }
];