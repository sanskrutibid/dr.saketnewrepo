import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import {
  KNEE_SLUGS,
  SHOULDER_SLUGS,
  HIP_SLUGS,
  REGENERATIVE_SLUGS,
  OTHER_SERVICE_SLUGS
} from '../service-slugs';

interface ServiceItem {
  title: string;
  slug: string;
}

interface ServiceGroup {
  heading: string;
  items: ServiceItem[];
}

// ---------------------------------------------------------------
// HIDE LINKS HERE
// Add the exact link title to hide it from the list, e.g. ['HTO', 'GOLDIC'].
// Leave empty to show everything.
// ---------------------------------------------------------------
const HIDDEN_TITLES: string[] = [
  // 'HTO',
];

// Add a group heading here to hide the whole group, e.g. ['Regenerative Medicine'].
const HIDDEN_GROUPS: string[] = [
  // 'Regenerative Medicine',
];

// Builds the list of links for a group (titles must follow the same order as the slugs)
const build = (titles: string[], slugs: string[]): ServiceItem[] =>
  titles
    .map((title, i) => ({ title, slug: slugs[i] }))
    .filter(item => !HIDDEN_TITLES.includes(item.title));

@Component({
  selector: 'app-services',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './services.component.html',
  styleUrl: './services.component.css'
})
export class ServicesComponent {
  groups: ServiceGroup[] = [
    {
      heading: 'Knee Pain',
      items: build(
        ['Knee Replacement', 'ACL / PCL Tear', 'Meniscus Tear', 'Cartilage Injury',
         'Knee Arthroscopy', 'HTO', 'Knee Deformity', 'Knee Arthritis'],
        KNEE_SLUGS
      )
    },
    {
      heading: 'Shoulder Pain',
      items: build(
        ['Shoulder Replacement', 'Shoulder Dislocation', 'Shoulder Arthroscopy',
         'Rotator Cuff Tear', 'Frozen Shoulder', 'SLAP Tear', 'Arthritis'],
        SHOULDER_SLUGS
      )
    },
    {
      heading: 'Hip Pain',
      items: build(
        ['Total Hip Replacement', 'Hemi Replacement', 'AVN Hip',
         'Pelvi Acetabular Fracture', 'Core Decompression Hip'],
        HIP_SLUGS
      )
    },
    {
      heading: 'Regenerative Medicine',
      items: build(
        ['PRP', 'GFC', 'GOLDIC', 'Adipose Stem Cell Therapy'],
        REGENERATIVE_SLUGS
      )
    },
    {
      heading: 'Other Services',
      items: build(
        ['Fracture And Trauma', 'Foot And Ankle', 'Paediatric Orthopaedics',
         'Non-Operative Spine Treatment', 'Hand And Microsurgery'],
        OTHER_SERVICE_SLUGS
      )
    }
  ].filter(g => !HIDDEN_GROUPS.includes(g.heading) && g.items.length > 0);
}