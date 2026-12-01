import { Component, OnInit } from '@angular/core';
import { SafeUrlPipe } from '../safe-url.pipe';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { SHOULDER_SLUGS } from '../service-slugs'; // ADDED
import { ServiceFaqComponent } from '../service-faq/service-faq.component'; // ADDED: visible FAQ section

interface ServiceLink { label: string; slug: string; }

const SERVICES: Record<string, ServiceLink[]> = {
  'shoulder': [
    { label: 'Shoulder Replacement', slug: 'shoulder-replacement-in-nagpur' },
    { label: 'Shoulder Dislocation', slug: 'shoulder-dislocation-in-nagpur' },
    { label: 'Shoulder Arthroscopy', slug: 'shoulder-arthroscopy-in-nagpur' },
    { label: 'Rotator Cuff Tear', slug: 'rotator-cuff-tear-in-nagpur' },
    { label: 'Frozen Shoulder', slug: 'frozen-shoulder-in-nagpur' },
    { label: 'SLAP Tear', slug: 'slap-tear-in-nagpur' },
    { label: 'Arthritis', slug: 'shoulder-arthritis-in-nagpur' },
  ],
};

function indexFromSlug(category: string, slug: string | null): number {
  const i = SERVICES[category].findIndex(s => s.slug === slug);
  return i >= 0 ? i : 0;
}

function slugFromLegacyIndex(category: string, value: string | null): string | null {
  if (value === null) return null;
  const item = SERVICES[category][+value];
  return item ? item.slug : null;
}

@Component({
  selector: 'app-shoulder',
  imports:[SafeUrlPipe,CommonModule,ServiceFaqComponent], // ADDED ServiceFaqComponent
  templateUrl: './shoulder.component.html',
  styleUrls: ['./shoulder.component.css']
})
export class ShoulderComponent implements OnInit {
  selectedTab = 0;

  shoulderTabs = [
    {
      title: 'Shoulder Replacement (Total/Reverse)',
      h1: 'Shoulder Replacement for Improved Movement and Comfort', // ADDED: page H1
      description: 'Shoulder replacement is a surgical procedure to replace parts of the shoulder joint with artificial components.',
      videoUrl: "https://www.youtube.com/embed/gqitRa4dm1U",
      details: {
        types: [
          { content: 'Total Shoulder Replacement' },
          { content: 'Reverse Shoulder Replacement' }
        ],
        benefits: [
          'Reduced shoulder pain',
          'Improved range of motion',
          'Better quality of life',
          'Enhanced shoulder strength'
        ],
        whenToUse: [
          'Severe arthritis in the shoulder joint',
          'Rotator cuff tear with arthritis',
          'Complex fractures',
          'Failed previous shoulder surgery'
        ]
      },
      beforeImage: 'assets/images/knee/shoulder-1 (1).jpg',
      afterImage: 'assets/images/knee/shoulder-2.jpg'
    },
    {
      title: 'Shoulder Dislocation',
      h1: 'Shoulder Dislocation Care for Better Joint Stability', // ADDED: page H1
      description: 'Shoulder dislocation occurs when the upper arm bone pops out of the shoulder blade socket.',
      videoUrl:"https://www.youtube.com/embed/_5Y7uYi8EZQ",
      details: {
        types: [
          { content: 'Closed reduction (non-surgical repositioning)' },
          { content: 'Immobilization with a sling or brace' },
          { content: 'Physical therapy for strengthening' },
          { content: 'Surgery for recurrent dislocations' }
        ],
        benefits: [
          'Faster recovery',
          'Reduced recurrence',
          'Restored function',
          'Prevention of long-term damage'
        ],
        whenToUse: [
          'Visible shoulder deformity',
          'Severe pain or swelling',
          'Inability to move the arm',
          'Recurrent dislocations'
        ]
      },
      beforeImage: 'assets/images/knee/Shoulder-Dislocation.png',
      afterImage: 'assets/images/knee/Shoulder-Dislocation-2.png'
    },
    {
      title: 'Shoulder Arthroscopy',
      h1: 'Shoulder Arthroscopy for Injuries and Joint Disorders', // ADDED: page H1
      description: 'A minimally invasive surgical technique for diagnosing and treating shoulder joint problems.',
      videoUrl: "https://www.youtube.com/embed/Lw_wCAtK_jM",
      details: {
        types: [
          { content: 'Labral repair' },
          { content: 'Rotator cuff repair' },
          { content: 'Subacromial decompression' }
        ],
        benefits: [
          'Less pain and scarring',
          'Quicker recovery',
          'Minimally invasive',
          'Day care procedure'
        ],
        whenToUse: [
          'Persistent shoulder pain',
          'Rotator cuff tears',
          'Shoulder instability',
          'Labrum injuries'
        ]
      },
      beforeImage: 'assets/images/knee/arthography.jpg',
      afterImage: 'assets/images/knee/arthography-1.jpg'
    },
    {
      title: 'Rotator Cuff Tear',
      h1: 'Rotator Cuff Tear Treatment for Better Shoulder Mobility', // ADDED: page H1
      description: 'A tear in the group of muscles and tendons stabilizing the shoulder joint.',
      videoUrl: "https://www.youtube.com/embed/OjdbkJDibjM",
      details: {
        types: [
          { content: 'Partial tear' },
          { content: 'Complete tear' },
          { content: 'Degenerative tear' }
        ],
        benefits: [
          'Improved strength and motion',
          'Pain relief',
          'Better function',
          'Stability of the shoulder'
        ],
        whenToUse: [
          'Difficulty lifting the arm',
          'Night shoulder pain',
          'Weakness in the arm',
          'Failed conservative treatments'
        ]
      },
      beforeImage: 'assets/images/knee/rotator-cuff-surgery.jpg',
      afterImage: 'assets/images/knee/rotator-cuff-surgery1.jpg'
    },
    {
      title: 'Frozen Shoulder',
      h1: 'Frozen Shoulder Treatment for Better Joint Movement', // ADDED: page H1
      description: 'A condition characterized by stiffness and pain in the shoulder joint.',
      videoUrl: "https://www.youtube.com/embed/f5XFJhYQnbg",
      details: {
        types: [
          { content: 'Freezing stage' },
          { content: 'Frozen stage' },
          { content: 'Thawing stage' }
        ],
        benefits: [
          'Pain reduction',
          'Restored mobility',
          'Better daily activity function',
          'Improved sleep'
        ],
        whenToUse: [
          'Persistent stiffness',
          'Loss of range of motion',
          'Long-term shoulder pain',
          'Ineffective physical therapy'
        ]
      },
      beforeImage: 'assets/images/knee/Frozen-Shoulder1.jpg',
      afterImage: 'assets/images/knee/Frozen-Shoulder.png'
    },
    {
      title: 'SLAP Tear',
      h1: 'SLAP Tear Treatment for Improved Shoulder Function', // ADDED: page H1
      description: 'A tear of the labrum in the top (superior) part of the shoulder socket.',
      videoUrl: "https://www.youtube.com/embed/75ARVxXIRBE",
      details: {
        types: [
          { content: 'Type I to Type IV based on severity' },
          { content: 'Labral debridement' },
          { content: 'Labral repair surgery' }
        ],
        benefits: [
          'Pain relief during overhead activities',
          'Improved shoulder stability',
          'Increased shoulder strength',
          'Return to sports/work'
        ],
        whenToUse: [
          'Clicking or locking sensations',
          'Decreased performance in sports',
          'Pain while lifting or reaching',
          'MRI diagnosis confirmation'
        ]
      },
      beforeImage: 'assets/images/knee/slap1.jpg',
      afterImage: 'assets/images/knee/slap.webp'
    },
    {
      title: 'Shoulder Arthritis',
      h1: 'Shoulder Arthritis Treatment for Better Joint Function', // ADDED: page H1
      description: 'A degenerative joint disease that causes pain and stiffness in the shoulder.',
      videoUrl: "https://www.youtube.com/embed/V_DqOIjkWAo",
      details: {
        types: [
          { content: 'Osteoarthritis' },
          { content: 'Rheumatoid arthritis' },
          { content: 'Post-traumatic arthritis' }
        ],
        benefits: [
          'Pain control',
          'Improved shoulder function',
          'Delays joint degeneration',
          'Better quality of life'
        ],
        whenToUse: [
          'Persistent joint pain',
          'Cracking sounds while moving',
          'Reduced shoulder movement',
          'Joint space narrowing in X-ray'
        ]
      },
      beforeImage: 'assets/images/knee/shoulder-arthritis.png',
      afterImage: 'assets/images/knee/shoulder-1.jpg'
    }
  ];

  constructor(private route: ActivatedRoute, private router: Router) {}

  // CHANGED: the slug lives in route.data (see app.routes.ts), not in a ":slug" param,
  // and the old redirect went to /shoulder/<slug>, which matches no route.
  ngOnInit(): void {
    // Slug URL -> select the matching tab
    this.route.data.subscribe(data => {
      const i = SHOULDER_SLUGS.indexOf(data['slug']);
      if (i !== -1) {
        this.selectedTab = i;
      }
    });

    // Old links like /shoulder-replacement-in-nagpur?tab=2 -> redirect to the slug URL
    this.route.queryParams.subscribe(params => {
      if (params['tab'] !== undefined) {
        const i = +params['tab'];
        if (SHOULDER_SLUGS[i]) {
          this.selectedTab = i;
          this.router.navigate(['/', SHOULDER_SLUGS[i]], { replaceUrl: true });
        }
      }
    });
  }

}