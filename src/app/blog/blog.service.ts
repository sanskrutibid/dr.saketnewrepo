import { Injectable } from '@angular/core';

import { BlogPost } from './blog.model';

import { BLOG_POSTS } from './blog.data';

@Injectable({
  providedIn: 'root'
})
export class BlogService {

  private blogs: BlogPost[] = BLOG_POSTS;

  /** Newest blog first (by the blog's date), older ones after it. */
  getBlogs(): BlogPost[] {
    return [...this.blogs].sort(
      (a, b) => this.toTime(b.date) - this.toTime(a.date)
    );
  }

  private toTime(date: string): number {
    const t = Date.parse(date);
    return isNaN(t) ? 0 : t;
  }

  getBlogBySlug(slug: string): BlogPost | undefined {
    return this.blogs.find(
      blog =>
        blog.slug === slug ||
        blog.id === slug ||
        this.generateSlug(blog.title) === slug
    );
  }

  getRelatedBlogs(
    currentSlug: string,
    count: number = 2
  ): BlogPost[] {
    return this.getBlogs()
      .filter(
        blog =>
          blog.slug !== currentSlug &&
          blog.id !== currentSlug &&
          this.generateSlug(blog.title) !== currentSlug
      )
      .slice(0, count);
  }

  /**
   * Generate an SEO-friendly slug from the blog title.
   *
   * Example:
   *
   * Knee Replacement: A Complete Guide to Treatment, Surgery and Recovery
   *
   * becomes:
   *
   * knee-replacement-a-complete-guide-to-treatment-surgery-and-recovery
   */
  generateSlug(title: string): string {
    return title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
  }

  /**
   * The blog's own short slug. This is the one address each article lives at
   * (for example /knee-replacement-guide), and the one the sitemap and canonical use.
   */
  getBlogSlug(blog: BlogPost): string {
    return blog.slug;
  }

  /** Each guide links to its treatment page, and that page links back (see service-faq). */
  private readonly guideToTreatment: Record<string, { label: string; path: string }> = {
    'knee-replacement-guide': { label: 'Knee replacement in Nagpur', path: '/knee-replacement-in-nagpur' },
    'prp-regenerative-treatment-guide': { label: 'PRP therapy in Nagpur', path: '/prp-therapy-in-nagpur' },
    'shoulder-replacement-guide': { label: 'Shoulder replacement in Nagpur', path: '/shoulder-replacement-in-nagpur' },
    'meniscus-tear-guide': { label: 'Meniscus tear treatment in Nagpur', path: '/meniscus-tear-treatment-in-nagpur' },
    'fracture-treatment-guide': { label: 'Fracture and trauma treatment in Nagpur', path: '/fracture-and-trauma-treatment-in-nagpur' },
    'hip-replacement-surgery-guide': { label: 'Total hip replacement in Nagpur', path: '/total-hip-replacement-in-nagpur' },
    'foot-and-ankle-pain-guide': { label: 'Foot and ankle treatment in Nagpur', path: '/foot-and-ankle-treatment-in-nagpur' }
  };

  getTreatmentLink(guideSlug: string): { label: string; path: string } | undefined {
    return this.guideToTreatment[guideSlug];
  }

  /** The guide that belongs to a treatment page, for the link back. */
  getGuideForTreatment(treatmentPath: string): { title: string; path: string } | undefined {
    const slug = Object.keys(this.guideToTreatment).find(
      g => this.guideToTreatment[g].path === treatmentPath
    );
    const blog = slug ? this.blogs.find(b => b.slug === slug) : undefined;
    return blog ? { title: blog.title, path: '/' + blog.slug } : undefined;
  }
}
