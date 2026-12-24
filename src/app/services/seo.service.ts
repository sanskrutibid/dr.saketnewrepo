// seo.service.ts  -  EK HI FILE. Data (titles/descriptions) upar hai, logic neeche.
// Update karna ho to sirf upar ke PAGE_SEO / SERVICE_SEO / DEFAULT_SEO badlo.

import { Inject, Injectable } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { Title, Meta } from '@angular/platform-browser';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
// ---------- SLUG LISTS (yahin likhi hain, alag file import nahi hoti) ----------
// Naya page add karo to uska slug yahan bhi aur SERVICE_SEO mein bhi daalo.
const KNEE_SLUGS: string[] = [
  'knee-replacement-in-nagpur',
  'acl-pcl-tear-treatment-in-nagpur',
  'meniscus-tear-treatment-in-nagpur',
  'cartilage-injury-treatment-in-nagpur',
  'knee-arthroscopy-in-nagpur',
  'high-tibial-osteotomy-hto-in-nagpur',
  'knee-deformity-correction-in-nagpur',
  'knee-arthritis-treatment-in-nagpur'
];

const SHOULDER_SLUGS: string[] = [
  'shoulder-replacement-in-nagpur',
  'shoulder-dislocation-treatment-in-nagpur',
  'shoulder-arthroscopy-in-nagpur',
  'rotator-cuff-tear-treatment-in-nagpur',
  'frozen-shoulder-treatment-in-nagpur',
  'slap-tear-treatment-in-nagpur',
  'shoulder-arthritis-treatment-in-nagpur'
];

const HIP_SLUGS: string[] = [
  'total-hip-replacement-in-nagpur',
  'hemi-hip-replacement-in-nagpur',
  'avn-hip-treatment-in-nagpur',
  'pelvi-acetabular-fracture-treatment-in-nagpur',
  'core-decompression-hip-in-nagpur'
];

const REGENERATIVE_SLUGS: string[] = [
  'prp-therapy-in-nagpur',
  'gfc-therapy-in-nagpur',
  'goldic-therapy-in-nagpur',
  'adipose-stem-cell-therapy-in-nagpur'
];

const OTHER_SERVICE_SLUGS: string[] = [
  'fracture-and-trauma-treatment-in-nagpur',
  'foot-and-ankle-treatment-in-nagpur',
  'paediatric-orthopaedics-in-nagpur',
  'non-operative-spine-treatment-in-nagpur',
  'hand-and-microsurgery-in-nagpur'
];


interface PageSeo {
  title: string;
  description: string;
}

interface CategorySeo {
  slugs: string[];
  seo: PageSeo;
}

const SITE = 'https://drsaketmundhada.com';
const DEFAULT_OG_IMAGE = `${SITE}/assets/og/dr-saket-mundhada.jpg`;
const PHONE = '+91 85188 81929';

// true  = jis service page ka apna SERVICE_SEO nahi hai use slug se title banta hai
// false = category ka common title use hota hai
const UNIQUE_SERVICE_TITLES = true;

// ---------- HOME (aur koi bhi route jo list mein nahi hai) ----------
// HOME PAGE KA META TITLE YAHAN SE AATA HAI (index.html ka title ise override kar deta hai)
const DEFAULT_SEO: PageSeo = {
  title: 'Best Orthopedic Doctor in Nagpur | Dr. Saket Mundhada',
  description:
    'Best orthopedic surgeon in Nagpur for knee, shoulder & joint replacement: Dr. Saket Mundhada, 15+ years, 2,000+ joint replacements. Book now!'
};

// ---------- EXACT-URL PAGES ----------
const PAGE_SEO: { [path: string]: PageSeo } = {
  '/digital-card': {
    title: 'Digital Card | Dr. Saket Mundhada, Orthopedic Surgeon in Nagpur',
    description: "View the digital contact card of Dr. Saket Mundhada, including clinic details and appointment contact information in Nagpur."
  },
  '/services': {
    title: 'Orthopedic Services in Nagpur | Dr. Saket Mundhada',
    description:
      'Knee, hip and shoulder replacement, arthroscopy, PRP and regenerative treatment, trauma, foot, ankle and hand surgery in Nagpur by Dr. Saket Mundhada.'
  },
  '/about': {
    title: 'About Dr. Saket Mundhada | Orthopedic Surgeon, Nagpur',
    description:
      'MBBS, MS Orthopedics (KEM Mumbai), FARS. 15+ years of experience in joint replacement, arthroscopy and sports medicine in Nagpur.'
  },
  '/location': {
    title: 'Clinic Locations in Nagpur | Dr. Saket Mundhada',
    description:
      'Consulting at SMC Orthopedic SuperSpeciality Centre, Ganeshpeth, and NSH Hospital, Nagpur. Timings and directions.'
  },
  '/gallery': {
    title: 'Clinic & Surgery Gallery | Dr. Saket Mundhada, Nagpur',
    description:
      'Explore photos of SMC Orthopedic SuperSpeciality Centre, Nagpur, showcasing its modern facilities and patient care services.'
  },
  '/blog': {
    title: 'Orthopedic Health Articles | Dr. Saket Mundhada',
    description:
      'Articles on knee pain, joint replacement recovery, sports injuries and when surgery is actually needed, written by an orthopedic surgeon in Nagpur.'
  },
  '/contact': {
    title: 'Contact Dr. Saket Mundhada | Orthopedic Surgeon, Nagpur',
    description:
      'Call +91 85188 81929 or visit SMC Orthopedic SuperSpeciality Centre, Model Mill Square, Ganeshpeth, Nagpur. Mon to Sat: clinic 5 to 8:30 PM, NSH Hospital 11 AM to 4 PM.'
  },
  '/appointment': {
    title: 'Book an Appointment | Dr. Saket Mundhada, Nagpur',
    description:
      'Book a consultation with Dr. Saket Mundhada, orthopedic and joint replacement surgeon, Nagpur. Monday to Saturday: clinic 5 to 8:30 PM, NSH Hospital 11 AM to 4 PM.'
  },
  '/terms': {
    title: 'Terms and Conditions | Dr. Saket Mundhada',
    description:
      'Terms of use for the website of Dr. Saket Mundhada, orthopedic and joint replacement surgeon in Nagpur.'
  },
  '/privacy': {
    title: 'Privacy Policy | Dr. Saket Mundhada',
    description:
      'Privacy policy for the website of Dr. Saket Mundhada, orthopedic and joint replacement surgeon in Nagpur.'
  }
};

// ---------- INDIVIDUAL SERVICE PAGES (key = URL ka aakhri slug) ----------
// !! Slugs neeche mere andaaze hain (pattern: ...-in-nagpur).
// !! service-slugs.ts ke asli slugs se match kar lo.
const SERVICE_SEO: { [slug: string]: PageSeo } = {
  'knee-replacement-in-nagpur': {
    title: 'Knee Replacement in Nagpur | Dr. Saket Mundhada',
    description:
      'Get expert knee replacement in Nagpur with Dr. Saket Mundhada. Explore personalized treatment options to improve mobility and support recovery.'
  },
  'acl-pcl-tear-treatment-in-nagpur': {
    title: 'ACL PCL Tear Treatment in Nagpur | Dr. Saket Mundhada',
    description:
      'Get expert ACL and PCL tear treatment in Nagpur with Dr. Saket Mundhada. Explore diagnosis, treatment options and recovery support for knee injuries.'
  },
  'meniscus-tear-treatment-in-nagpur': {
    title: 'Meniscus Tear Treatment in Nagpur | Dr. Saket Mundhada',
    description:
      'Get meniscus tear treatment in Nagpur with Dr. Saket Mundhada. Explore expert diagnosis and personalized care to restore knee function and mobility.'
  },
  'cartilage-injury-treatment-in-nagpur': {
    title: 'Cartilage Injury Treatment in Nagpur | Dr. Saket Mundhada',
    description:
      'Explore cartilage injury treatment in Nagpur with Dr. Saket Mundhada. Get expert evaluation and personalized care to improve knee health and mobility.'
  },
  'high-tibial-osteotomy-hto-in-nagpur': {
    title: 'High Tibial Osteotomy in Nagpur | Dr. Saket Mundhada',
    description:
      'Explore High Tibial Osteotomy (HTO) in Nagpur with Dr. Saket Mundhada. Learn about treatment options to improve knee alignment, function and mobility.'
  },
  'knee-deformity-correction-in-nagpur': {
    title: 'Knee Deformity Correction in Nagpur | Dr. Saket Mundhada',
    description:
      'Discover knee deformity correction in Nagpur with Dr. Saket Mundhada. Explore personalized treatment options to improve leg alignment, stability and mobility.'
    // Option B: 'Looking for knee deformity correction in Nagpur? Dr. Saket Mundhada offers expert evaluation and personalized treatment to improve knee alignment and mobility.'
  },
  'knee-arthritis-treatment-in-nagpur': {
    title: 'Knee Arthritis Treatment in Nagpur | Dr. Saket Mundhada',
    description:
      'Find knee arthritis treatment in Nagpur with Dr. Saket Mundhada. Explore personalized care options to manage joint pain, improve movement and support mobility.'
  },

  // ---------- SHOULDER ----------
  'shoulder-replacement-in-nagpur': {
    title: 'Shoulder Replacement in Nagpur | Dr. Saket Mundhada',
    description:
      'Seeking shoulder replacement in Nagpur? Discover personalized treatment with Dr. Saket Mundhada to relieve joint pain, restore movement and improve daily function.'
  },
  'shoulder-dislocation-treatment-in-nagpur': {
    title: 'Shoulder Dislocation Treatment in Nagpur | Dr. Saket Mundhada',
    description:
      'Get shoulder dislocation treatment in Nagpur with Dr. Saket Mundhada. Explore expert evaluation and personalized care to restore shoulder stability and movement.'
  },
  'shoulder-arthroscopy-in-nagpur': {
    title: 'Shoulder Arthroscopy in Nagpur | Dr. Saket Mundhada',
    description:
      'Discover shoulder arthroscopy in Nagpur with Dr. Saket Mundhada. Explore treatment options for shoulder injuries, joint problems and improved mobility.'
  },
  'rotator-cuff-tear-treatment-in-nagpur': {
    title: 'Rotator Cuff Tear Treatment in Nagpur | Dr. Saket Mundhada',
    description:
      'Get rotator cuff tear treatment in Nagpur with Dr. Saket Mundhada. Learn about diagnosis and tailored care to restore shoulder function and mobility.'
  },
  'frozen-shoulder-treatment-in-nagpur': {
    title: 'Frozen Shoulder Treatment in Nagpur | Dr. Saket Mundhada',
    description:
      'Get frozen shoulder treatment in Nagpur with Dr. Saket Mundhada. Explore personalized care options to reduce stiffness, ease pain and improve shoulder mobility.'
  },

  // ---------- SHOULDER (aur) ----------
  'slap-tear-treatment-in-nagpur': {
    title: 'SLAP Tear Treatment in Nagpur | Dr. Saket Mundhada',
    description:
      'Find SLAP tear treatment in Nagpur with Dr. Saket Mundhada. Explore expert evaluation and personalized care to address shoulder pain and restore joint function.'
  },
  'shoulder-arthritis-treatment-in-nagpur': {
    title: 'Shoulder Arthritis Treatment in Nagpur | Dr. Saket Mundhada',
    description:
      'Find shoulder arthritis treatment in Nagpur with Dr. Saket Mundhada. Explore personalized care to manage joint pain, improve shoulder movement and support mobility.'
  },

  // ---------- HIP ----------
  'total-hip-replacement-in-nagpur': {
    title: 'Total Hip Replacement in Nagpur | Dr. Saket Mundhada',
    description:
      'Explore total hip replacement in Nagpur with Dr. Saket Mundhada. Discover personalized treatment options to relieve hip pain and improve mobility.'
  },
  'hemi-hip-replacement-in-nagpur': {
    title: 'Hemi Hip Replacement in Nagpur | Dr. Saket Mundhada',
    description:
      'Learn about hemi hip replacement in Nagpur with Dr. Saket Mundhada. Explore treatment options for hip fractures, joint care and improved mobility.'
  },
  'avn-hip-treatment-in-nagpur': {
    title: 'AVN Hip Treatment in Nagpur | Dr. Saket Mundhada',
    description:
      'Discover AVN hip treatment in Nagpur with Dr. Saket Mundhada. Explore treatment options to manage hip pain, protect joint function and improve mobility.'
  },
  'pelvi-acetabular-fracture-treatment-in-nagpur': {
    title: 'Pelvi-Acetabular Fracture Treatment in Nagpur | Dr. Saket Mundhada',
    description:
      'Get pelvi-acetabular fracture treatment in Nagpur with Dr. Saket Mundhada. Explore specialized orthopedic care for pelvic injuries and recovery support.'
  },
  'core-decompression-hip-in-nagpur': {
    title: 'Core Decompression Hip Surgery in Nagpur | Dr. Saket Mundhada',
    description:
      'Explore core decompression hip treatment in Nagpur with Dr. Saket Mundhada. Learn about care options for avascular necrosis to preserve hip function and mobility.'
  },

  // ---------- PRP / REGENERATIVE ----------
  'prp-therapy-in-nagpur': {
    title: 'PRP Therapy in Nagpur | Dr. Saket Mundhada',
    description:
      'Discover PRP therapy in Nagpur with Dr. Saket Mundhada. Learn how this treatment may support joint health, manage pain and aid recovery from sports injuries.'
  },
  'gfc-therapy-in-nagpur': {
    title: 'GFC Therapy in Nagpur | Dr. Saket Mundhada',
    description:
      'Explore GFC therapy in Nagpur with Dr. Saket Mundhada. Learn about this treatment option for joint pain and sports injuries to support mobility and recovery.'
  },
  'goldic-therapy-in-nagpur': {
    title: 'GOLDIC Therapy in Nagpur | Dr. Saket Mundhada',
    description:
      'Discover GOLDIC therapy in Nagpur with Dr. Saket Mundhada. Learn about this treatment approach for joint discomfort, sports injuries and recovery support.'
  },
  'adipose-stem-cell-therapy-in-nagpur': {
    title: 'Adipose Stem Cell Therapy in Nagpur | Dr. Saket Mundhada',
    description:
      'Explore adipose stem cell therapy in Nagpur with Dr. Saket Mundhada. Learn about this treatment approach for joint conditions and personalized orthopedic care.'
  },

  // ---------- TRAUMA, FOOT, ANKLE, PAEDIATRIC, SPINE, HAND ----------
  'fracture-and-trauma-treatment-in-nagpur': {
    title: 'Fracture and Trauma Treatment in Nagpur | Dr. Saket Mundhada',
    description:
      'Get fracture and trauma treatment in Nagpur with Dr. Saket Mundhada. Explore specialized orthopedic care for bone injuries, fractures and recovery needs.'
  },
  'foot-and-ankle-treatment-in-nagpur': {
    title: 'Foot and Ankle Treatment in Nagpur | Dr. Saket Mundhada',
    description:
      'Find foot and ankle treatment in Nagpur with Dr. Saket Mundhada. Explore specialized orthopedic care for injuries, joint pain and improved mobility.'
  },
  'paediatric-orthopaedics-in-nagpur': {
    title: 'Paediatric Orthopedics in Nagpur | Dr. Saket Mundhada',
    description:
      'Find paediatric orthopedic care in Nagpur with Dr. Saket Mundhada. Explore specialized treatment for children\'s bone, joint and musculoskeletal conditions.'
  },
  'non-operative-spine-treatment-in-nagpur': {
    title: 'Non-Operative Spine Treatment in Nagpur | Dr. Saket Mundhada',
    description:
      'Explore non-operative spine treatment in Nagpur with Dr. Saket Mundhada. Discover personalized care options for back pain, spinal conditions and better mobility.'
  },
  'hand-and-microsurgery-in-nagpur': {
    title: 'Hand and Microsurgery in Nagpur | Dr. Saket Mundhada',
    description:
      'Discover hand and microsurgery in Nagpur with Dr. Saket Mundhada. Explore specialized care for hand injuries, nerve damage and conditions affecting hand function.'
  }

  // Naya page add karna ho to yahan ek block aur jod do.
};

// ---------- CATEGORY FALLBACK (jin pages ka SERVICE_SEO nahi hai) ----------
const CATEGORY_SEO: CategorySeo[] = [
  {
    slugs: KNEE_SLUGS,
    seo: {
      title: 'Knee Replacement Surgeon in Nagpur | Dr. Saket Mundhada',
      description:
        'Knee replacement, ACL and PCL repair, meniscus tear, knee arthroscopy and HTO in Nagpur by Dr. Saket Mundhada. 2,000+ joint replacements.'
    }
  },
  {
    slugs: HIP_SLUGS,
    seo: {
      title: 'Hip Replacement Surgeon in Nagpur | Dr. Saket Mundhada',
      description:
        'Total hip replacement, hemi replacement, AVN hip and core decompression in Nagpur, by a surgeon with 15+ years in joint replacement.'
    }
  },
  {
    slugs: SHOULDER_SLUGS,
    seo: {
      title: 'Shoulder Surgeon in Nagpur | Arthroscopy & Replacement',
      description:
        'Shoulder replacement, dislocation, rotator cuff tear, frozen shoulder and SLAP tear treatment in Nagpur by Dr. Saket Mundhada.'
    }
  },
  {
    slugs: REGENERATIVE_SLUGS,
    seo: {
      title: 'PRP & Regenerative Orthopedics in Nagpur | Dr. Saket Mundhada',
      description:
        'PRP, GFC, GOLDIC and adipose stem cell therapy for joint pain in Nagpur. Non surgical options explained honestly.'
    }
  },
  {
    slugs: OTHER_SERVICE_SLUGS,
    seo: {
      title: 'Trauma, Foot, Ankle & Hand Surgery in Nagpur',
      description:
        'Fracture and trauma care, foot and ankle surgery, paediatric orthopedics, non-operative spine treatment and hand microsurgery in Nagpur.'
    }
  }
];

// ---------- EXPORTED HELPERS (schema.service.ts inhe './seo.service' se import karta hai) ----------

/** "/about/?x=1#top" -> "/about"  (query, hash aur aakhri slash hata deta hai) */
export function cleanPath(url: string): string {
  return (url || '/').split('?')[0].split('#')[0].replace(/\/+$/, '') || '/';
}

/**
 * Canonical path: duplicate URLs ko ek hi URL par laata hai.
 *  /home                                  -> /
 *  /location/knee-replacement-specialist-* -> /knee-replacement-specialist-*
 */
export function canonicalPathFor(path: string): string {
  const p = cleanPath(path);
  if (p === '/home') {
    return '/';
  }
  if (p.startsWith('/location/') && /specialist/.test(p)) {
    return p.replace('/location', '');
  }
  return p;
}

/** Page ki social/OG image. Abhi sab pages ke liye default image. */
export function ogImageFor(path: string): string {
  return DEFAULT_OG_IMAGE;
}

interface BlogSeo extends PageSeo {
  path: string;   // e.g. '/blog/my-post'
  image: string;  // absolute URL
}

@Injectable({
  providedIn: 'root'
})
export class SeoService {

  // Set by the blog-detail component (see setBlogSeo below)
  private blogSeo: BlogSeo | null = null;

  constructor(
    private titleService: Title,
    private metaService: Meta,
    private router: Router,
    @Inject(DOCUMENT) private document: Document
  ) {
    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => this.updateSeo(event.urlAfterRedirects));

    // Apply SEO for the page that is open on first load
    this.updateSeo(this.router.url);
  }

  /**
   * Call this from the blog-detail component after the post is loaded.
   * image must be an absolute URL.
   */
  setBlogSeo(p: { slug: string; title: string; description: string; image: string }): void {
    this.blogSeo = {
      path: `/blog/${p.slug}`,   // CHANGED: pehle `/${p.slug}` tha
      title: p.title,
      description: p.description,
      image: p.image
    };
    this.apply(this.blogSeo.path, this.blogSeo, this.blogSeo.image, 'article');
  }

  private getSeo(currentPath: string): PageSeo {
    // 1. Exact page match
    if (PAGE_SEO[currentPath]) {
      return PAGE_SEO[currentPath];
    }

    const slug = currentPath.replace(/^\//, '');
    const lastSeg = slug.split('/').pop() || slug;

    // 2. Individual service page with its own title/description
    if (SERVICE_SEO[lastSeg]) {
      return SERVICE_SEO[lastSeg];
    }

    const name = this.nameFromSlug(lastSeg);

    // 3. Location pages (/knee-replacement-specialist-near-dharampeth-nagpur and /location/...)
    if (/specialist/.test(lastSeg)) {
      const m = lastSeg.match(/near-(.+)-nagpur$/);
      const area = m
        ? m[1].split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
        : '';
      return {
        title: `${name} | Dr. Saket Mundhada`,
        description: area
          ? `Knee replacement specialist for patients near ${area}, Nagpur. Dr. Saket Mundhada, 15+ years and 2,000+ joint replacements. Call ${PHONE}.`
          : `Knee replacement specialist in Nagpur. Dr. Saket Mundhada, 15+ years and 2,000+ joint replacements. Call ${PHONE}.`
      };
    }

    // 4. Category fallback (knee / hip / shoulder / regenerative / other)
    const category = CATEGORY_SEO.find(c => c.slugs.includes(slug) || c.slugs.includes(lastSeg));
    if (category) {
      return UNIQUE_SERVICE_TITLES
        ? { title: `${name} in Nagpur | Dr. Saket Mundhada`, description: category.seo.description }
        : category.seo;
    }

    // 5. Default
    return DEFAULT_SEO;
  }

  updateSeo(url: string): void {
    const currentPath = cleanPath(url);

    // CHANGED: Blog posts live at /blog/<slug>: use what the blog-detail component set
    if (this.blogSeo && this.blogSeo.path === currentPath) {
      this.apply(currentPath, this.blogSeo, this.blogSeo.image, 'article');
      return;
    }

    // /blog/<slug> addresses before the blog-detail component has set its SEO:
    // fall back to a title built from the slug
    if (currentPath.startsWith('/blog/')) {
      const name = this.nameFromSlug(currentPath.replace('/blog/', ''));
      this.apply(
        currentPath,
        { title: `${name} | Dr. Saket Mundhada`, description: DEFAULT_SEO.description },
        DEFAULT_OG_IMAGE,
        'article'
      );
      return;
    }

    this.apply(currentPath, this.getSeo(currentPath), ogImageFor(currentPath), 'website');
  }

  private apply(path: string, seo: PageSeo, image: string, ogType: string): void {
   const canonicalPath = canonicalPathFor(path);
   const pageUrl = canonicalPath === '/' ? `${SITE}/` : `${SITE}${canonicalPath}`;
    const customImage = image !== DEFAULT_OG_IMAGE;

    // 1. Remove ALL old description / social tags (including duplicates from index.html)
    [
      'meta[name="description"]', 'meta[name="keywords"]',
      'meta[property="og:title"]',
      'meta[property="og:description"]',
      'meta[property="og:type"]',
      'meta[property="og:url"]',
      'meta[property="og:image"]',
      'meta[name="twitter:card"]',
      'meta[name="twitter:title"]',
      'meta[name="twitter:description"]',
      'meta[name="twitter:image"]'
    ].forEach(sel => this.removeAllTags(sel));

    if (customImage) {
      this.removeAllTags('meta[property="og:image:width"]');
      this.removeAllTags('meta[property="og:image:height"]');
    }

    // 2. Title
    this.titleService.setTitle(seo.title);

    // 3. New tags
    this.metaService.addTag({ name: 'description', content: seo.description });
    { this.metaService.addTag({ name: 'keywords', content: 'best orthopedic doctor in Nagpur, best orthopedic surgeon in Nagpur, best shoulder surgeon in Nagpur, best knee surgeon in Nagpur, best joint replacement surgeon in Nagpur' }); }
    this.metaService.addTag({ property: 'og:title', content: seo.title });
    this.metaService.addTag({ property: 'og:description', content: seo.description });
    this.metaService.addTag({ property: 'og:type', content: ogType });
    this.metaService.addTag({ property: 'og:url', content: pageUrl });
    this.metaService.addTag({ property: 'og:image', content: image });
    this.metaService.addTag({ name: 'twitter:card', content: 'summary_large_image' });
    this.metaService.addTag({ name: 'twitter:title', content: seo.title });
    this.metaService.addTag({ name: 'twitter:description', content: seo.description });
    this.metaService.addTag({ name: 'twitter:image', content: image });

    // Canonical yahan nahi hai: CanonicalService (app.component mein) sambhalta hai
  }

  /** "acl-pcl-tear-treatment-in-nagpur" -> "ACL PCL Tear" */
  private nameFromSlug(slug: string): string {
    return slug
      .replace(/-in-nagpur$/, '')
      .replace(/-treatment$/, '')
      .split('-')
      .map(w =>
        /^(acl|pcl|hto|prp|gfc|avn|slap|goldic)$/i.test(w)
          ? w.toUpperCase()
          : w.charAt(0).toUpperCase() + w.slice(1)
      )
      .join(' ');
  }

  private removeAllTags(selector: string): void {
    this.document.head
      .querySelectorAll(selector)
      .forEach(tag => tag.remove());
  }
}