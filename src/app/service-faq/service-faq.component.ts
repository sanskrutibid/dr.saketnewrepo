// NEW FILE: src/app/service-faq/service-faq.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { BlogService } from '../blog/blog.service';
import { SERVICE_FAQS, FaqItem } from '../service-faqs';

/**
 * Visible FAQ section for treatment pages.
 * Reads the current service slug from the route (route.data.slug) and shows
 * the matching questions. The same data feeds the FAQPage JSON-LD in
 * schema.service.ts, so the markup always matches the visible text.
 *
 * Usage in a page template:  <app-service-faq></app-service-faq>
 */
@Component({
  selector: 'app-service-faq',
  imports: [CommonModule, RouterLink],
  template: `
    <section *ngIf="faqs.length" class="container my-5">
      <h2 class="text-danger h3 mb-4">Frequently Asked Questions</h2>

      <details *ngFor="let f of faqs" class="border rounded p-3 mb-2 bg-white">
        <summary class="fw-semibold">{{ f.q }}</summary>
        <p class="mt-2 mb-0">{{ f.a }}</p>
      </details>
    </section>

    <section *ngIf="guide" class="container my-4">
      <p class="mb-0">
        Read the full patient guide:
        <a [routerLink]="guide.path">{{ guide.title }}</a>
      </p>
    </section>
  `
})
export class ServiceFaqComponent implements OnInit {
  faqs: FaqItem[] = [];
  guide?: { title: string; path: string };

  constructor(private route: ActivatedRoute, private blogs: BlogService) {}

  ngOnInit(): void {
    this.route.data.subscribe(data => {
      this.faqs = SERVICE_FAQS[data['slug']] ?? [];
      this.guide = this.blogs.getGuideForTreatment('/' + data['slug']);
    });
  }
}