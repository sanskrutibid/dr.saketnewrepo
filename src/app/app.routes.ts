import { inject } from '@angular/core';
import { CanMatchFn, Routes } from '@angular/router';
import { BlogService } from './blog/blog.service';
import {
  KNEE_SLUGS,
  SHOULDER_SLUGS,
  HIP_SLUGS,
  OTHER_SERVICE_SLUGS,
  REGENERATIVE_SLUGS
} from './service-slugs';

const kneeLoader = () => import('./knee/knee.component').then(m => m.KneeComponent);
const shoulderLoader = () => import('./shoulder/shoulder.component').then(m => m.ShoulderComponent);
const hipLoader = () => import('./hip/hip.component').then(m => m.HipComponent);
const regenerativeLoader = () => import('./regenerative-medicine/regenerative-medicine.component').then(m => m.RegenerativeMedicineComponent);
const otherServicesLoader = () => import('./other-services/other-services.component').then(m => m.OtherServicesComponent);
const blogDetailLoader = () => import('./blog/blog-detail/blog-detail.component').then(m => m.BlogDetailComponent);

// Old blog URLs (/your-blog-slug) are only redirected when the slug really exists in blog.data.ts.
// Any other single-segment address falls through to the not-found page below.
const blogExists: CanMatchFn = (_route, segments) => {
  const slug = segments.length === 1 ? segments[0].path : '';
  return !!slug && !!inject(BlogService).getBlogBySlug(slug);
};

// Builds one route per service slug, all with "-in-nagpur" at the end
const buildServiceRoutes = (slugs: string[], loader: () => Promise<any>): Routes =>
  slugs.map(slug => ({ path: slug, loadComponent: loader, data: { slug } }));

export const routes: Routes = [
    { path: '', loadComponent: () => import('./home/home.component').then(m => m.HomeComponent) },
    { path: 'home', redirectTo: '', pathMatch: 'full' },
    { path: 'appointment', loadComponent: () => import('./appointment/appointment.component').then(m => m.AppointmentComponent) },
    { path: 'gallery', loadComponent: () => import('./gellery/gellery.component').then(m => m.GelleryComponent) },
    { path: 'blog', loadComponent: () => import('./blog/blog-list/blog-list.component').then(m => m.BlogListComponent) },

    // ===== Blog detail page: URL is /blog/your-blog-slug =====
    { path: 'blog/:slug', loadComponent: blogDetailLoader },

    { path: 'about', loadComponent: () => import('./about-us/about-us.component').then(m => m.AboutUsComponent) },
    { path: 'contact', loadComponent: () => import('./contacts/contacts.component').then(m => m.ContactsComponent) },

    // ===== Digital Card page: /digital-card =====
    // Must stay ABOVE the ':slug' redirect route and the '**' not-found route.
    { path: 'digital-card', loadComponent: () => import('./digital-card/digital-card.component').then(m => m.DigitalCardComponent) },

    // ===== Questions page (formerly FAQ) =====
    { path: 'question', loadComponent: () => import('./faq/faq.component').then(m => m.FaqComponent) },
    { path: 'faq', redirectTo: 'question', pathMatch: 'full' },

    // ===== Legal pages (footer links) =====
    { path: 'terms', loadComponent: () => import('./terms/terms.component').then(m => m.TermsComponent) },
    { path: 'privacy', loadComponent: () => import('./privacy/privacy.component').then(m => m.PrivacyComponent) },

    // ===== Main "Services" page: URL stays http://localhost:4200/services (like /about) =====
    // Reuses the existing Knee component (no new files) - it shows the first service by default.
    { path: 'services', loadComponent: kneeLoader },

    // Old category URLs -> redirect to the matching slug URL (query params like ?tab=2 are kept,
    // and the component then sends the visitor to the exact service page)
    { path: 'knee', redirectTo: 'knee-replacement-in-nagpur', pathMatch: 'full' },
    { path: 'shoulder', redirectTo: 'shoulder-replacement-in-nagpur', pathMatch: 'full' },
    { path: 'hip', redirectTo: 'total-hip-replacement-in-nagpur', pathMatch: 'full' },
    { path: 'regenerative', redirectTo: 'prp-therapy-in-nagpur', pathMatch: 'full' },
    { path: 'other-services', redirectTo: 'fracture-and-trauma-treatment-in-nagpur', pathMatch: 'full' },
    { path: 'location', loadComponent: () => import('./location/location.component').then(m => m.LocationComponent) },

    // ===== Service pages: each service has its own URL ending with -in-nagpur =====
    ...buildServiceRoutes(KNEE_SLUGS, kneeLoader),
    ...buildServiceRoutes(SHOULDER_SLUGS, shoulderLoader),
    ...buildServiceRoutes(HIP_SLUGS, hipLoader),
    ...buildServiceRoutes(OTHER_SERVICE_SLUGS, otherServicesLoader),
    ...buildServiceRoutes(REGENERATIVE_SLUGS, regenerativeLoader),

    { path: 'location/knee-replacement-specialist-nagpur', loadComponent: () => import('./location/knee-replacement-specialist-nagpur/knee-replacement-specialist-nagpur.component').then(m => m.KneeReplacementSpecialistNagpurComponent) },
    { path: 'knee-replacement-specialist-nagpur', loadComponent: () => import('./location/knee-replacement-specialist-nagpur/knee-replacement-specialist-nagpur.component').then(m => m.KneeReplacementSpecialistNagpurComponent) },

    // Location Near Pages
    { path: 'location/knee-replacement-specialist-near-dharampeth-nagpur', loadComponent: () => import('./location/knee-replacement-specialist-near-dharampeth-nagpur/knee-replacement-specialist-near-dharampeth-nagpur.component').then(m => m.KneeReplacementSpecialistNearDharampethNagpurComponent) },
    { path: 'knee-replacement-specialist-near-dharampeth-nagpur', loadComponent: () => import('./location/knee-replacement-specialist-near-dharampeth-nagpur/knee-replacement-specialist-near-dharampeth-nagpur.component').then(m => m.KneeReplacementSpecialistNearDharampethNagpurComponent) },

    { path: 'location/knee-replacement-specialist-near-civil-lines-nagpur', loadComponent: () => import('./location/knee-replacement-specialist-near-civil-lines-nagpur/knee-replacement-specialist-near-civil-lines-nagpur.component').then(m => m.KneeReplacementSpecialistNearCivilLinesNagpurComponent) },
    { path: 'knee-replacement-specialist-near-civil-lines-nagpur', loadComponent: () => import('./location/knee-replacement-specialist-near-civil-lines-nagpur/knee-replacement-specialist-near-civil-lines-nagpur.component').then(m => m.KneeReplacementSpecialistNearCivilLinesNagpurComponent) },

    { path: 'location/knee-replacement-specialist-near-sadar-nagpur', loadComponent: () => import('./location/knee-replacement-specialist-near-sadar-nagpur/knee-replacement-specialist-near-sadar-nagpur.component').then(m => m.KneeReplacementSpecialistNearSadarNagpurComponent) },
    { path: 'knee-replacement-specialist-near-sadar-nagpur', loadComponent: () => import('./location/knee-replacement-specialist-near-sadar-nagpur/knee-replacement-specialist-near-sadar-nagpur.component').then(m => m.KneeReplacementSpecialistNearSadarNagpurComponent) },

    { path: 'location/knee-replacement-specialist-near-wardha-road-nagpur', loadComponent: () => import('./location/knee-replacement-specialist-near-wardha-road-nagpur/knee-replacement-specialist-near-wardha-road-nagpur.component').then(m => m.KneeReplacementSpecialistNearWardhaRoadNagpurComponent) },
    { path: 'knee-replacement-specialist-near-wardha-road-nagpur', loadComponent: () => import('./location/knee-replacement-specialist-near-wardha-road-nagpur/knee-replacement-specialist-near-wardha-road-nagpur.component').then(m => m.KneeReplacementSpecialistNearWardhaRoadNagpurComponent) },

    { path: 'location/knee-replacement-specialist-near-manish-nagar-nagpur', loadComponent: () => import('./location/knee-replacement-specialist-near-manish-nagar-nagpur/knee-replacement-specialist-near-manish-nagar-nagpur.component').then(m => m.KneeReplacementSpecialistNearManishNagarNagpurComponent) },
    { path: 'knee-replacement-specialist-near-manish-nagar-nagpur', loadComponent: () => import('./location/knee-replacement-specialist-near-manish-nagar-nagpur/knee-replacement-specialist-near-manish-nagar-nagpur.component').then(m => m.KneeReplacementSpecialistNearManishNagarNagpurComponent) },

    { path: 'location/knee-replacement-specialist-near-pratap-nagar-nagpur', loadComponent: () => import('./location/knee-replacement-specialist-near-pratap-nagar-nagpur/knee-replacement-specialist-near-pratap-nagar-nagpur.component').then(m => m.KneeReplacementSpecialistNearPratapNagarNagpurComponent) },
    { path: 'knee-replacement-specialist-near-pratap-nagar-nagpur', loadComponent: () => import('./location/knee-replacement-specialist-near-pratap-nagar-nagpur/knee-replacement-specialist-near-pratap-nagar-nagpur.component').then(m => m.KneeReplacementSpecialistNearPratapNagarNagpurComponent) },

    { path: 'location/knee-replacement-specialist-near-trimurti-nagar-nagpur', loadComponent: () => import('./location/knee-replacement-specialist-near-trimurti-nagar-nagpur/knee-replacement-specialist-near-trimurti-nagar-nagpur.component').then(m => m.KneeReplacementSpecialistNearTrimurtiNagarNagpurComponent) },
    { path: 'knee-replacement-specialist-near-trimurti-nagar-nagpur', loadComponent: () => import('./location/knee-replacement-specialist-near-trimurti-nagar-nagpur/knee-replacement-specialist-near-trimurti-nagar-nagpur.component').then(m => m.KneeReplacementSpecialistNearTrimurtiNagarNagpurComponent) },

    { path: 'location/knee-replacement-specialist-near-narendra-nagar-nagpur', loadComponent: () => import('./location/knee-replacement-specialist-near-narendra-nagar-nagpur/knee-replacement-specialist-near-narendra-nagar-nagpur.component').then(m => m.KneeReplacementSpecialistNearNarendraNagarNagpurComponent) },
    { path: 'knee-replacement-specialist-near-narendra-nagar-nagpur', loadComponent: () => import('./location/knee-replacement-specialist-near-narendra-nagar-nagpur/knee-replacement-specialist-near-narendra-nagar-nagpur.component').then(m => m.KneeReplacementSpecialistNearNarendraNagarNagpurComponent) },

    { path: 'location/knee-replacement-specialist-near-somalwada-nagpur', loadComponent: () => import('./location/knee-replacement-specialist-near-somalwada-nagpur/knee-replacement-specialist-near-somalwada-nagpur.component').then(m => m.KneeReplacementSpecialistNearSomalwadaNagpurComponent) },
    { path: 'knee-replacement-specialist-near-somalwada-nagpur', loadComponent: () => import('./location/knee-replacement-specialist-near-somalwada-nagpur/knee-replacement-specialist-near-somalwada-nagpur.component').then(m => m.KneeReplacementSpecialistNearSomalwadaNagpurComponent) },

    { path: 'location/knee-replacement-specialist-near-khamla-nagpur', loadComponent: () => import('./location/knee-replacement-specialist-near-khamla-nagpur/knee-replacement-specialist-near-khamla-nagpur.component').then(m => m.KneeReplacementSpecialistNearKhamlaNagpurComponent) },
    { path: 'knee-replacement-specialist-near-khamla-nagpur', loadComponent: () => import('./location/knee-replacement-specialist-near-khamla-nagpur/knee-replacement-specialist-near-khamla-nagpur.component').then(m => m.KneeReplacementSpecialistNearKhamlaNagpurComponent) },

    { path: 'location/knee-replacement-specialist-near-ramdaspeth-nagpur', loadComponent: () => import('./location/knee-replacement-specialist-near-ramdaspeth-nagpur/knee-replacement-specialist-near-ramdaspeth-nagpur.component').then(m => m.KneeReplacementSpecialistNearRamdaspethNagpurComponent) },
    { path: 'knee-replacement-specialist-near-ramdaspeth-nagpur', loadComponent: () => import('./location/knee-replacement-specialist-near-ramdaspeth-nagpur/knee-replacement-specialist-near-ramdaspeth-nagpur.component').then(m => m.KneeReplacementSpecialistNearRamdaspethNagpurComponent) },

    
    { path: 'location/knee-replacement-specialist-near-bajaj-nagar-nagpur', loadComponent: () => import('./location/knee-replacement-specialist-near-bajaj-nagar-nagpur/knee-replacement-specialist-near-bajaj-nagar-nagpur.component').then(m => m.KneeReplacementSpecialistNearBajajNagarNagpurComponent) },
    { path: 'knee-replacement-specialist-near-bajaj-nagar-nagpur', loadComponent: () => import('./location/knee-replacement-specialist-near-bajaj-nagar-nagpur/knee-replacement-specialist-near-bajaj-nagar-nagpur.component').then(m => m.KneeReplacementSpecialistNearBajajNagarNagpurComponent) },

    { path: 'location/knee-replacement-specialist-near-laxmi-nagar-nagpur', loadComponent: () => import('./location/knee-replacement-specialist-near-laxmi-nagar-nagpur/knee-replacement-specialist-near-laxmi-nagar-nagpur.component').then(m => m.KneeReplacementSpecialistNearLaxmiNagarNagpurComponent) },
    { path: 'knee-replacement-specialist-near-laxmi-nagar-nagpur', loadComponent: () => import('./location/knee-replacement-specialist-near-laxmi-nagar-nagpur/knee-replacement-specialist-near-laxmi-nagar-nagpur.component').then(m => m.KneeReplacementSpecialistNearLaxmiNagarNagpurComponent) },

    { path: 'location/knee-replacement-specialist-near-sitabuldi-nagpur', loadComponent: () => import('./location/knee-replacement-specialist-near-sitabuldi-nagpur/knee-replacement-specialist-near-sitabuldi-nagpur.component').then(m => m.KneeReplacementSpecialistNearSitabuldiNagpurComponent) },
    { path: 'knee-replacement-specialist-near-sitabuldi-nagpur', loadComponent: () => import('./location/knee-replacement-specialist-near-sitabuldi-nagpur/knee-replacement-specialist-near-sitabuldi-nagpur.component').then(m => m.KneeReplacementSpecialistNearSitabuldiNagpurComponent) },

    // ===== Old blog URL: /your-blog-slug -> redirect to /blog/your-blog-slug =====
    // Only matches slugs that exist (see blogExists above).
    { path: ':slug', canMatch: [blogExists], redirectTo: 'blog/:slug' },

    // ===== Not found: MUST stay LAST =====
    { path: '404', loadComponent: () => import('./not-found.component').then(m => m.NotFoundComponent) },
    { path: '**', loadComponent: () => import('./not-found.component').then(m => m.NotFoundComponent) }
];