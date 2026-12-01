import { Component, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, RouterModule, Router } from '@angular/router';
import { BlogService } from '../blog.service';
import { BlogPost } from '../blog.model';
import { SchemaService } from '../../services/schema.service'; // ADDED
import { SeoService } from '../../services/seo.service'; // ADDED

@Component({
  selector: 'app-blog-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './blog-detail.component.html',
  styleUrls: ['./blog-detail.component.css']
})
export class BlogDetailComponent implements OnInit {
  blog?: BlogPost;
  relatedBlogs: BlogPost[] = [];
  treatmentLink?: { label: string; path: string };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private blogService: BlogService,
    private schema: SchemaService, // ADDED
    private seo: SeoService, // ADDED
    @Inject(PLATFORM_ID) private platformId: object
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const slug = params.get('slug');
      if (slug) {
        this.blog = this.blogService.getBlogBySlug(slug);
        if (this.blog) {
          // ADDED: the URL must always show the blog's own slug. If the visitor came through a
          // different URL (for example an old long one), switch to the real slug and stop here;
          // this component runs again for the new URL.
          if (this.blog.slug !== slug) {
            this.router.navigate(['/', this.blog.slug], { replaceUrl: true });
            return;
          }

          this.relatedBlogs = this.blogService.getRelatedBlogs(this.blog.slug);
          this.treatmentLink = this.blogService.getTreatmentLink(this.blog.slug);
          if (isPlatformBrowser(this.platformId)) {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }

          const description = this.blog.metaDescription || this.blog.shortDescription;
          const rawImage = this.blog.image.startsWith('http')
            ? this.blog.image
            : 'https://drsaketmundhada.com/' + this.blog.image.replace(/^\//, '');
          // Some image file names contain spaces (e.g. "PRP Regenerative Treatment_ _Blog Post_.png").
          // WhatsApp / Facebook need a properly encoded URL, so encode it once.
          const image = rawImage.includes('%') ? rawImage : encodeURI(rawImage);

          // ADDED: BlogPosting + breadcrumb schema for this post
          this.schema.blogPost({
            title: this.blog.title,
            description,
            image,
            slug: this.blog.slug,
            datePublished: this.toIsoDate(this.blog.date),
            category: this.blog.category,
            tags: this.blog.tags,
            readTime: this.blog.readTime,
            faqs: this.blog.faqs
          });

          // ADDED: title, description, og:url, og:image and og:type=article for this post
          this.seo.setBlogSeo({
            slug: this.blog.slug,
            title: this.blog.metaTitle || this.blog.title,
            description,
            image
          });
        } else {
          this.router.navigate(['/blog']);
        }
      }
    });
  }

  // ADDED: Google ko date ISO format (YYYY-MM-DD) mein chahiye.
  private toIsoDate(value: string): string {
    if (/^\d{4}-\d{2}-\d{2}/.test(value)) {
      return value;
    }
    const d = new Date(value);
    if (isNaN(d.getTime())) {
      return value;
    }
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${mm}-${dd}`;
  }
}