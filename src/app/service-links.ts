export interface ServiceLink {
  label: string;
  slug: string;
}

// ORDER MUST MATCH the order of tabs/items inside each component.
export const SERVICES: Record<string, ServiceLink[]> = {
  knee: [
    { label: 'Knee Replacement',  slug: 'knee-replacement-in-nagpur' },
    { label: 'ACL / PCL Tear',    slug: 'acl-pcl-tear-in-nagpur' },
    { label: 'Meniscus Tear',     slug: 'meniscus-tear-in-nagpur' },
    { label: 'Cartilage Injury',  slug: 'cartilage-injury-in-nagpur' },
    { label: 'Knee Arthroscopy',  slug: 'knee-arthroscopy-in-nagpur' },
    { label: 'HTO',               slug: 'hto-in-nagpur' },
    { label: 'Knee Deformity',    slug: 'knee-deformity-in-nagpur' },
    { label: 'Knee Arthritis',    slug: 'knee-arthritis-in-nagpur' },
  ],
  shoulder: [
    { label: 'Shoulder Replacement', slug: 'shoulder-replacement-in-nagpur' },
    { label: 'Shoulder Dislocation', slug: 'shoulder-dislocation-in-nagpur' },
    { label: 'Shoulder Arthroscopy', slug: 'shoulder-arthroscopy-in-nagpur' },
    { label: 'Rotator Cuff Tear',    slug: 'rotator-cuff-tear-in-nagpur' },
    { label: 'Frozen Shoulder',      slug: 'frozen-shoulder-in-nagpur' },
    { label: 'SLAP Tear',            slug: 'slap-tear-in-nagpur' },
    { label: 'Arthritis',            slug: 'shoulder-arthritis-in-nagpur' },
  ],
  hip: [
    { label: 'Total Hip Replacement',     slug: 'total-hip-replacement-in-nagpur' },
    { label: 'Hemi Replacement',          slug: 'hemi-replacement-in-nagpur' },
    { label: 'AVN Hip',                   slug: 'avn-hip-in-nagpur' },
    { label: 'Pelvi Acetabular Fracture', slug: 'pelvi-acetabular-fracture-in-nagpur' },
    { label: 'Core Decompression Hip',    slug: 'core-decompression-hip-in-nagpur' },
  ],
  regenerative: [
    { label: 'PRP',                       slug: 'prp-in-nagpur' },
    { label: 'GFC',                       slug: 'gfc-in-nagpur' },
    { label: 'GOLDIC',                    slug: 'goldic-in-nagpur' },
    { label: 'Adipose Stem Cell Therapy', slug: 'adipose-stem-cell-therapy-in-nagpur' },
  ],
  'other-services': [
    { label: 'Fracture And Trauma',           slug: 'fracture-and-trauma-in-nagpur' },
    { label: 'Foot And Ankle',                slug: 'foot-and-ankle-in-nagpur' },
    { label: 'Paediatric Orthopaedics',       slug: 'paediatric-orthopaedics-in-nagpur' },
    { label: 'Non Operative Spine Treatment', slug: 'non-operative-spine-treatment-in-nagpur' },
    { label: 'Hand And Microsurgery',         slug: 'hand-and-microsurgery-in-nagpur' },
  ],
};

/** Returns the index of the service for a slug (0 if not found). */
export function indexFromSlug(category: string, slug: string | null): number {
  const i = SERVICES[category].findIndex(s => s.slug === slug);
  return i >= 0 ? i : 0;
}

/**
 * Old links like /knee?tab=2 or /regenerative?panel=1 : returns the new
 * slug for that index, or null if the old query value is not valid.
 */
export function slugFromLegacyIndex(category: string, value: string | null): string | null {
  if (value === null) return null;
  const item = SERVICES[category][+value];
  return item ? item.slug : null;
}