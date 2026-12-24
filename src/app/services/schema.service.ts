// schema.service.ts - JSON-LD structured data, DIFFERENT for every page type:
//   Home            -> WebPage + full Physician + full MedicalClinic + WebSite
//   /about          -> AboutPage + full Physician (credentials, knowsAbout)
//   /contact        -> ContactPage + full MedicalClinic (contactPoint, hours)
//   /appointment    -> WebPage + ReserveAction
//   /gallery        -> ImageGallery
//   /blog           -> Blog + list of all posts
//   /services       -> CollectionPage + list of all 29 services
//   /location       -> CollectionPage + list of all 15 area pages
//   service page    -> MedicalWebPage + MedicalProcedure + FAQPage (its own questions)
//   area page       -> WebPage + Service (areaServed = that area)
//   blog post       -> BlogPosting + FAQPage (its own questions)
// Every page also has its own @id, name, description, URL, primary image and BreadcrumbList.
import { Inject, Injectable } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { ogImageFor, canonicalPathFor, cleanPath } from './seo.service';
import { SERVICE_FAQS } from '../service-faqs';
import { BLOG_POSTS } from '../blog/blog.data';

// ================== DATA ==================
const SITE = 'https://drsaketmundhada.com';
const PERSON_IMAGE = `${SITE}/assets/images/dr.png`;

const DOCTOR = {
  name: 'Dr. Saket Mundhada',
  alternateName: ['Dr. Saket G. Mundhada', 'Dr. Saket Ghanshyam Mundhada'],
  jobTitle: 'Orthopedic and Joint Replacement Surgeon',
  phone: '+918518881929',
  specialty: 'https://schema.org/Musculoskeletal',
  description:
    'Orthopedic and joint replacement surgeon in Nagpur with over 15 years of practice. MBBS, MS Orthopedics (KEM Mumbai), FARS. Knee, hip and shoulder replacement, arthroscopy, sports injuries and trauma.',
  alumniOf: 'Seth G.S. Medical College and KEM Hospital, Mumbai',
  credentials: [
    { category: 'degree', name: 'MBBS' },
    { category: 'degree', name: 'MS (Orthopedics)' },
    { category: 'fellowship', name: 'FARS' }
  ],
  hospital: 'NSH Hospital, Nagpur',
  knowsAbout: [
    'Knee replacement', 'Hip replacement', 'Shoulder replacement', 'Arthroscopy',
    'ACL reconstruction', 'Sports injuries', 'Fracture and trauma surgery', 'Regenerative medicine'
  ]
};

const CLINIC = {
  name: 'SMC Orthopedic SuperSpeciality Centre',
  description:
    'Orthopedic clinic of Dr. Saket Mundhada for joint replacement, arthroscopy and sports injury, in Ganeshpeth, Nagpur.',
  street: 'Model Mill Square, opposite Gajanan Mandir, near Ganeshpeth Police Station, Ganeshpeth',
  city: 'Nagpur',
  state: 'Maharashtra',
  postalCode: '440018', // !! verify karo
  country: 'IN',
  map: 'https://share.google/sYzM2EYU3IbWPWU1R',
  image: `${SITE}/assets/images/Image-6.jpeg`,
  days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  // Clinic (Ganeshpeth) evening hours.
  opens: '17:00',
  closes: '20:30'
};

const SAME_AS: string[] = [
  'https://www.facebook.com/drsaketmundhada',
  'https://www.instagram.com/dr.saketmundhada/',
  'https://www.linkedin.com/in/drsaketmundhada',
  'https://www.youtube.com/@drsaket.mundhada'
];

// name, body part, procedure type for each service page (key = URL slug)
type ProcType = 'SurgicalProcedure' | 'NoninvasiveProcedure' | 'PercutaneousProcedure' | '';
const SERVICE_INFO: { [slug: string]: { name: string; body: string; type: ProcType } } = {
  'knee-replacement-in-nagpur':              { name: 'Knee Replacement Surgery', body: 'Knee', type: 'SurgicalProcedure' },
  'acl-pcl-tear-treatment-in-nagpur':        { name: 'ACL and PCL Tear Treatment', body: 'Knee ligaments', type: 'SurgicalProcedure' },
  'meniscus-tear-treatment-in-nagpur':       { name: 'Meniscus Tear Treatment', body: 'Knee meniscus', type: 'SurgicalProcedure' },
  'cartilage-injury-treatment-in-nagpur':    { name: 'Cartilage Injury Treatment', body: 'Knee cartilage', type: 'SurgicalProcedure' },
  'knee-arthroscopy-in-nagpur':              { name: 'Knee Arthroscopy', body: 'Knee', type: 'SurgicalProcedure' },
  'high-tibial-osteotomy-hto-in-nagpur':     { name: 'High Tibial Osteotomy (HTO)', body: 'Knee and tibia', type: 'SurgicalProcedure' },
  'knee-deformity-correction-in-nagpur':     { name: 'Knee Deformity Correction', body: 'Knee and leg alignment', type: 'SurgicalProcedure' },
  'knee-arthritis-treatment-in-nagpur':      { name: 'Knee Arthritis Treatment', body: 'Knee', type: '' },
  'shoulder-replacement-in-nagpur':          { name: 'Shoulder Replacement Surgery', body: 'Shoulder', type: 'SurgicalProcedure' },
  'shoulder-dislocation-treatment-in-nagpur':{ name: 'Shoulder Dislocation Treatment', body: 'Shoulder', type: 'SurgicalProcedure' },
  'shoulder-arthroscopy-in-nagpur':          { name: 'Shoulder Arthroscopy', body: 'Shoulder', type: 'SurgicalProcedure' },
  'rotator-cuff-tear-treatment-in-nagpur':   { name: 'Rotator Cuff Tear Treatment', body: 'Shoulder rotator cuff', type: 'SurgicalProcedure' },
  'frozen-shoulder-treatment-in-nagpur':     { name: 'Frozen Shoulder Treatment', body: 'Shoulder', type: '' },
  'slap-tear-treatment-in-nagpur':           { name: 'SLAP Tear Treatment', body: 'Shoulder labrum', type: 'SurgicalProcedure' },
  'shoulder-arthritis-treatment-in-nagpur':  { name: 'Shoulder Arthritis Treatment', body: 'Shoulder', type: '' },
  'total-hip-replacement-in-nagpur':         { name: 'Total Hip Replacement Surgery', body: 'Hip', type: 'SurgicalProcedure' },
  'hemi-hip-replacement-in-nagpur':          { name: 'Hemi Hip Replacement Surgery', body: 'Hip', type: 'SurgicalProcedure' },
  'avn-hip-treatment-in-nagpur':             { name: 'AVN (Avascular Necrosis) Hip Treatment', body: 'Hip', type: '' },
  'pelvi-acetabular-fracture-treatment-in-nagpur': { name: 'Pelvi-Acetabular Fracture Treatment', body: 'Pelvis and acetabulum', type: 'SurgicalProcedure' },
  'core-decompression-hip-in-nagpur':        { name: 'Core Decompression of the Hip', body: 'Hip', type: 'SurgicalProcedure' },
  'prp-therapy-in-nagpur':                   { name: 'Platelet-Rich Plasma (PRP) Therapy', body: 'Joints and soft tissue', type: 'PercutaneousProcedure' },
  'gfc-therapy-in-nagpur':                   { name: 'GFC (Growth Factor Concentrate) Therapy', body: 'Joints and soft tissue', type: 'PercutaneousProcedure' },
  'goldic-therapy-in-nagpur':                { name: 'GOLDIC Therapy', body: 'Joint cartilage', type: 'SurgicalProcedure' },
  'adipose-stem-cell-therapy-in-nagpur':     { name: 'Adipose Stem Cell Therapy', body: 'Joints', type: 'PercutaneousProcedure' },
  'fracture-and-trauma-treatment-in-nagpur': { name: 'Fracture and Trauma Treatment', body: 'Bones', type: 'SurgicalProcedure' },
  'foot-and-ankle-treatment-in-nagpur':      { name: 'Foot and Ankle Treatment', body: 'Foot and ankle', type: '' },
  'paediatric-orthopaedics-in-nagpur':       { name: 'Paediatric Orthopedic Care', body: 'Bones and joints in children', type: '' },
  'non-operative-spine-treatment-in-nagpur': { name: 'Non-Operative Spine Treatment', body: 'Spine', type: 'NoninvasiveProcedure' },
  'hand-and-microsurgery-in-nagpur':         { name: 'Hand and Microsurgery', body: 'Hand and nerves', type: 'SurgicalProcedure' }
};

const ID_DOCTOR = `${SITE}/#physician`;
const ID_CLINIC = `${SITE}/#clinic`;
const ID_WEBSITE = `${SITE}/#website`;

interface BlogEntry {
  path: string;
  title: string;
  description: string;
  image: string;
  json: any;      // BlogPosting
  faq: any | null; // FAQPage
}

@Injectable({ providedIn: 'root' })
export class SchemaService {
  private readonly SCRIPT_ATTR = 'data-seo-schema';
  private blog: BlogEntry | null = null;

  constructor(private router: Router, @Inject(DOCUMENT) private document: Document) {}

  /** AppComponent constructor calls this once */
  init(): void {
    this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe(e => this.update(e.urlAfterRedirects));
    this.update(this.router.url);
  }

  /** blog-detail.component.ts calls this when a post is loaded */
  blogPost(p: {
    slug?: string; path?: string; title?: string; headline?: string;
    description?: string; excerpt?: string; image?: string;
    datePublished?: string; date?: string; dateModified?: string;
    category?: string; tags?: string[]; readTime?: string;
    faqs?: { question: string; answer: string }[];
    [key: string]: any;
  }): void {
    // CHANGED: blog posts now live at /blog/<slug>
    const path = p.path || (p.slug ? `/blog/${p.slug}` : cleanPath(this.router.url));
    const pageUrl = `${SITE}${path}`;
    const published = p.datePublished || p.date;
    const title = p.headline || p.title || this.document.title || '';
    const image = p.image || PERSON_IMAGE;

    const article: any = {
      '@type': 'BlogPosting',
      '@id': `${pageUrl}#article`,
      mainEntityOfPage: { '@id': `${pageUrl}#webpage` },
      headline: title.slice(0, 110),
      description: p.description || p.excerpt || '',
      image: { '@type': 'ImageObject', url: image },
      author: this.physicianRef(),
      reviewedBy: this.physicianRef(),
      publisher: this.physicianRef(),
      inLanguage: 'en-IN'
    };
    if (published) article.datePublished = published;
    if (p.dateModified || published) article.dateModified = p.dateModified || published;
    if (p.category) article.articleSection = p.category;
    if (p.tags && p.tags.length) article.keywords = p.tags.join(', ');

    const faq = p.faqs && p.faqs.length
      ? this.faqPage(`${pageUrl}#faq`, p.faqs.map(f => ({ q: f.question, a: f.answer })))
      : null;

    this.blog = { path, title, description: article.description, image, json: article, faq };
    this.update(path);
  }

  // ================= MAIN BUILDER =================
  private update(url: string): void {
    const path = cleanPath(url);
    const canonical = canonicalPathFor(path);
    const pageUrl = canonical === '/' ? `${SITE}/` : `${SITE}${canonical}`;
    const last = canonical.split('/').pop() || '';

    const isBlogPost = !!this.blog && this.blog.path === path;
    const title = isBlogPost ? this.blog!.title : this.document.title;
    const description = isBlogPost ? this.blog!.description : this.metaDescription();
    const image = isBlogPost ? this.blog!.image : ogImageFor(path);

    const base = {
      '@id': `${pageUrl}#webpage`,
      url: pageUrl,
      name: title,
      description,
      inLanguage: 'en-IN',
      isPartOf: { '@id': ID_WEBSITE },
      primaryImageOfPage: { '@type': 'ImageObject', url: image },
      breadcrumb: { '@id': `${pageUrl}#breadcrumb` }
    };

    const graph: any[] = [];

    if (canonical === '/') {
      graph.push(
        this.fullPhysician(), this.fullClinic(), this.website(),
        { '@type': 'WebPage', ...base, about: { '@id': ID_DOCTOR } }
      );
    } else if (canonical === '/about') {
      graph.push(
        this.fullPhysician(),
        { '@type': 'AboutPage', ...base, mainEntity: { '@id': ID_DOCTOR } }
      );
    } else if (canonical === '/contact') {
      graph.push(
        this.fullClinic(true),
        { '@type': 'ContactPage', ...base, mainEntity: { '@id': ID_CLINIC } }
      );
    } else if (canonical === '/appointment') {
      graph.push(
        this.clinicRef(),
        {
          '@type': 'WebPage', ...base, about: { '@id': ID_CLINIC },
          potentialAction: {
            '@type': 'ReserveAction',
            name: 'Book an appointment with Dr. Saket Mundhada',
            target: { '@type': 'EntryPoint', urlTemplate: pageUrl, actionPlatform: ['http://schema.org/DesktopWebPlatform', 'http://schema.org/MobileWebPlatform'] },
            result: { '@type': 'Reservation', name: 'Orthopedic consultation' }
          }
        }
      );
    } else if (canonical === '/gallery') {
      graph.push(
        this.clinicRef(),
        { '@type': 'ImageGallery', ...base, about: { '@id': ID_CLINIC }, contentLocation: { '@type': 'Place', name: CLINIC.name, address: this.address() } }
      );
    } else if (canonical === '/blog') {
      graph.push({
        '@type': 'Blog', ...base, publisher: this.physicianRef(),
        blogPost: BLOG_POSTS.map(b => ({
          '@type': 'BlogPosting',
          headline: b.metaTitle || b.title,
          // CHANGED: blog posts now live at /blog/<slug>
          url: `${SITE}/blog/${b.slug}`,
          datePublished: this.iso(b.date)
        }))
      });
    } else if (canonical === '/services') {
      graph.push({
        '@type': 'CollectionPage', ...base, about: { '@id': ID_DOCTOR },
        mainEntity: this.itemList(Object.keys(SERVICE_INFO).map(s => ({ name: SERVICE_INFO[s].name, url: `${SITE}/${s}` })))
      });
    } else if (canonical === '/location') {
      graph.push(
        this.clinicRef(),
        {
          '@type': 'CollectionPage', ...base, about: { '@id': ID_CLINIC },
          mainEntity: this.itemList(this.locationSlugs().map(s => ({ name: this.nameFromSlug(s), url: `${SITE}/${s}` })))
        }
      );
    } else if (SERVICE_INFO[last]) {
      const info = SERVICE_INFO[last];
      const procedure: any = {
        '@type': 'MedicalProcedure',
        '@id': `${pageUrl}#procedure`,
        name: info.name,
        description,
        bodyLocation: info.body,
        performer: this.physicianRef(),
        availableAtOrFrom: this.clinicRef()
      };
      if (info.type) procedure.procedureType = `https://schema.org/${info.type}`;
      graph.push(
        this.physicianRef(),
        { '@type': 'MedicalWebPage', ...base, about: { '@id': procedure['@id'] }, mainEntity: { '@id': procedure['@id'] } },
        procedure
      );
      const faqs = SERVICE_FAQS[last];
      if (faqs && faqs.length) graph.push(this.faqPage(`${pageUrl}#faq`, faqs));
    } else if (/specialist/.test(last)) {
      const area = this.areaFromSlug(last);
      graph.push(
        this.physicianRef(), this.clinicRef(),
        {
          '@type': 'WebPage', ...base, about: { '@id': `${pageUrl}#service` }, mainEntity: { '@id': `${pageUrl}#service` }
        },
        {
          '@type': 'Service',
          '@id': `${pageUrl}#service`,
          name: area ? `Knee replacement surgery for patients near ${area}, Nagpur` : 'Knee replacement surgery in Nagpur',
          serviceType: 'Knee replacement',
          provider: { '@id': ID_DOCTOR },
          areaServed: area
            ? { '@type': 'Place', name: `${area}, Nagpur`, address: { '@type': 'PostalAddress', addressLocality: area, addressRegion: CLINIC.state, addressCountry: CLINIC.country } }
            : { '@type': 'City', name: CLINIC.city },
          availableChannel: {
            '@type': 'ServiceChannel',
            servicePhone: { '@type': 'ContactPoint', telephone: DOCTOR.phone, contactType: 'appointments' },
            serviceLocation: { '@id': ID_CLINIC }
          }
        }
      );
    } else if (isBlogPost) {
      graph.push(
        this.physicianRef(),
        { '@type': 'WebPage', ...base, about: { '@id': `${pageUrl}#article` }, mainEntity: { '@id': `${pageUrl}#article` } },
        this.blog!.json
      );
      if (this.blog!.faq) graph.push(this.blog!.faq);
    } else {
      graph.push({ '@type': 'WebPage', ...base });
    }

    const crumbs = this.breadcrumb(canonical, pageUrl, title, last, isBlogPost);
    if (crumbs) graph.push(crumbs);

    this.write({ '@context': 'https://schema.org', '@graph': graph });
  }

  // ================= BUILDING BLOCKS =================
  private address(): any {
    return {
      '@type': 'PostalAddress',
      streetAddress: CLINIC.street,
      addressLocality: CLINIC.city,
      addressRegion: CLINIC.state,
      postalCode: CLINIC.postalCode,
      addressCountry: CLINIC.country
    };
  }

  private physicianRef(): any {
    return { '@type': 'Physician', '@id': ID_DOCTOR, name: DOCTOR.name, url: `${SITE}/` };
  }

  private clinicRef(): any {
    return { '@type': ['MedicalClinic', 'LocalBusiness'], '@id': ID_CLINIC, name: CLINIC.name, telephone: DOCTOR.phone, address: this.address() };
  }

  private fullPhysician(): any {
    const data: any = {
      '@type': 'Physician',
      '@id': ID_DOCTOR,
      name: DOCTOR.name,
      alternateName: DOCTOR.alternateName,
      jobTitle: DOCTOR.jobTitle,
      url: `${SITE}/`,
      image: PERSON_IMAGE,
      telephone: DOCTOR.phone,
      description: DOCTOR.description,
      medicalSpecialty: DOCTOR.specialty,
      alumniOf: { '@type': 'CollegeOrUniversity', name: DOCTOR.alumniOf },
      hasCredential: DOCTOR.credentials.map(c => ({
        '@type': 'EducationalOccupationalCredential',
        credentialCategory: c.category,
        name: c.name
      })),
      knowsAbout: DOCTOR.knowsAbout,
      areaServed: { '@type': 'City', name: CLINIC.city },
      hospitalAffiliation: { '@type': 'Hospital', name: DOCTOR.hospital },
      worksFor: { '@id': ID_CLINIC }
    };
    if (SAME_AS.length) data.sameAs = SAME_AS;
    return data;
  }

  private fullClinic(withContact = false): any {
    const c: any = {
      '@type': ['MedicalClinic', 'LocalBusiness'],
      '@id': ID_CLINIC,
      name: CLINIC.name,
      description: CLINIC.description,
      url: `${SITE}/location`,
      image: CLINIC.image,
      telephone: DOCTOR.phone,
      medicalSpecialty: DOCTOR.specialty,
      address: this.address(),
      hasMap: CLINIC.map,
      openingHoursSpecification: [
        { '@type': 'OpeningHoursSpecification', dayOfWeek: CLINIC.days, opens: CLINIC.opens, closes: CLINIC.closes }
      ],
      employee: { '@id': ID_DOCTOR }
    };
    if (withContact) {
      c.contactPoint = { '@type': 'ContactPoint', telephone: DOCTOR.phone, contactType: 'appointments', areaServed: 'IN', availableLanguage: ['English', 'Hindi', 'Marathi'] };
    }
    return c;
  }

  private website(): any {
    return { '@type': 'WebSite', '@id': ID_WEBSITE, url: `${SITE}/`, name: DOCTOR.name, inLanguage: 'en-IN', publisher: { '@id': ID_DOCTOR } };
  }

  private faqPage(id: string, items: { q: string; a: string }[]): any {
    return {
      '@type': 'FAQPage',
      '@id': id,
      mainEntity: items.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } }))
    };
  }

  private itemList(items: { name: string; url: string }[]): any {
    return {
      '@type': 'ItemList',
      numberOfItems: items.length,
      itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, url: it.url }))
    };
  }

  private breadcrumb(canonical: string, pageUrl: string, title: string, last: string, isBlogPost: boolean): any | null {
    if (canonical === '/') return null;
    const items: any[] = [{ '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` }];
    const add = (name: string, item: string) =>
      items.push({ '@type': 'ListItem', position: items.length + 1, name, item });

    if (isBlogPost) {
      add('Blog', `${SITE}/blog`);
      add((title || this.nameFromSlug(last)).slice(0, 80), pageUrl);
    } else if (SERVICE_INFO[last]) {
      add('Services', `${SITE}/services`);
      add(SERVICE_INFO[last].name, pageUrl);
    } else if (/specialist/.test(last)) {
      add('Locations', `${SITE}/location`);
      add(this.nameFromSlug(last), pageUrl);
    } else {
      add(this.nameFromSlug(last), pageUrl);
    }
    return { '@type': 'BreadcrumbList', '@id': `${pageUrl}#breadcrumb`, itemListElement: items };
  }

  // ================= HELPERS =================
  private metaDescription(): string {
    const el = this.document.head.querySelector('meta[name="description"]');
    return (el && el.getAttribute('content')) || '';
  }

  private locationSlugs(): string[] {
    return [
      'knee-replacement-specialist-nagpur',
      ...['dharampeth', 'civil-lines', 'sadar', 'wardha-road', 'manish-nagar', 'pratap-nagar', 'trimurti-nagar',
          'narendra-nagar', 'somalwada', 'khamla', 'ramdaspeth', 'bajaj-nagar', 'laxmi-nagar', 'sitabuldi']
        .map(a => `knee-replacement-specialist-near-${a}-nagpur`)
    ];
  }

  private areaFromSlug(slug: string): string {
    const m = slug.match(/near-(.+)-nagpur$/);
    return m ? m[1].split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ') : '';
  }

  private iso(value: string): string {
    if (/^\d{4}-\d{2}-\d{2}/.test(value)) return value;
    const d = new Date(value);
    if (isNaN(d.getTime())) return value;
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  private nameFromSlug(slug: string): string {
    return slug
      .replace(/-in-nagpur$/, '')
      .replace(/-treatment$/, '')
      .split('-')
      .map(w => /^(acl|pcl|hto|prp|gfc|avn|slap|goldic)$/i.test(w) ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
  }

  /** Removes the old schema and writes the new <script type="application/ld+json"> */
  private write(json: object): void {
    this.document.head.querySelectorAll(`script[${this.SCRIPT_ATTR}]`).forEach(el => el.remove());
    const script = this.document.createElement('script');
    script.type = 'application/ld+json';
    script.setAttribute(this.SCRIPT_ATTR, 'true');
    script.text = JSON.stringify(json);
    this.document.head.appendChild(script);
  }
}