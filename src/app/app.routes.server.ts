import { RenderMode, ServerRoute } from '@angular/ssr';
import { BLOG_POSTS } from './blog/blog.data';

/**
 * Every page is prerendered at build time, so each HTML file already contains
 * its headings and text (crawlers and AI assistants do not need to run scripts).
 */
export const serverRoutes: ServerRoute[] = [
  // Blog guides live at /<slug> (e.g. /knee-replacement-guide)
  {
    path: ':slug',
    renderMode: RenderMode.Prerender,
    async getPrerenderParams() {
      return BLOG_POSTS.map(post => ({ slug: post.slug }));
    }
  },
  // Old /blog/<slug> addresses are 301-redirected by Apache; inside the app they just redirect.
  { path: 'blog/:slug', renderMode: RenderMode.Client },
  { path: '404', renderMode: RenderMode.Prerender },
  { path: '**', renderMode: RenderMode.Prerender }
];
