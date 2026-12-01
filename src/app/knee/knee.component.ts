import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { SafeUrlPipe } from '../safe-url.pipe';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { KNEE_SLUGS } from '../service-slugs';
import { ServiceFaqComponent } from '../service-faq/service-faq.component'; // ADDED: visible FAQ section

@Component({
  selector: 'app-knee',
  imports:[SafeUrlPipe,CommonModule,RouterLink,ServiceFaqComponent], // ADDED ServiceFaqComponent
  templateUrl: './knee.component.html',
  styleUrls: ['./knee.component.css']
})
export class KneeComponent implements OnInit{
  selectedTab = 0;

  // true only on the main /services page (no slug) -> show the list, not a treatment
  isServicesPage = true;

  // list shown on the /services page (same slugs as the header menu)
  serviceGroups = [
    {
      title: 'Knee Pain',
      items: [
        { label: 'Knee Replacement', slug: 'knee-replacement-in-nagpur' },
        { label: 'ACL / PCL Tear', slug: 'acl-pcl-tear-treatment-in-nagpur' },
        { label: 'Meniscus Tear', slug: 'meniscus-tear-treatment-in-nagpur' },
        { label: 'Cartilage Injury', slug: 'cartilage-injury-treatment-in-nagpur' },
        { label: 'Knee Arthroscopy', slug: 'knee-arthroscopy-in-nagpur' },
        { label: 'HTO', slug: 'high-tibial-osteotomy-hto-in-nagpur' },
        { label: 'Knee Deformity', slug: 'knee-deformity-correction-in-nagpur' },
        { label: 'Knee Arthritis', slug: 'knee-arthritis-treatment-in-nagpur' }
      ]
    },
    {
      title: 'Shoulder Pain',
      items: [
        { label: 'Shoulder Replacement', slug: 'shoulder-replacement-in-nagpur' },
        { label: 'Shoulder Dislocation', slug: 'shoulder-dislocation-treatment-in-nagpur' },
        { label: 'Shoulder Arthroscopy', slug: 'shoulder-arthroscopy-in-nagpur' },
        { label: 'Rotator Cuff Tear', slug: 'rotator-cuff-tear-treatment-in-nagpur' },
        { label: 'Frozen Shoulder', slug: 'frozen-shoulder-treatment-in-nagpur' },
        { label: 'SLAP Tear', slug: 'slap-tear-treatment-in-nagpur' },
        { label: 'Arthritis', slug: 'shoulder-arthritis-treatment-in-nagpur' }
      ]
    },
    {
      title: 'Hip Pain',
      items: [
        { label: 'Total Hip Replacement', slug: 'total-hip-replacement-in-nagpur' },
        { label: 'Hemi Replacement', slug: 'hemi-hip-replacement-in-nagpur' },
        { label: 'AVN Hip', slug: 'avn-hip-treatment-in-nagpur' },
        { label: 'Pelvi Acetabular Fracture', slug: 'pelvi-acetabular-fracture-treatment-in-nagpur' },
        { label: 'Core Decompression Hip', slug: 'core-decompression-hip-in-nagpur' }
      ]
    },
    {
      title: 'Regenerative Medicine',
      items: [
        { label: 'PRP', slug: 'prp-therapy-in-nagpur' },
        { label: 'GFC', slug: 'gfc-therapy-in-nagpur' },
        { label: 'GOLDIC', slug: 'goldic-therapy-in-nagpur' },
        { label: 'Adipose Stem Cell Therapy', slug: 'adipose-stem-cell-therapy-in-nagpur' }
      ]
    },
    {
      title: 'Other Services',
      items: [
        { label: 'Fracture And Trauma', slug: 'fracture-and-trauma-treatment-in-nagpur' },
        { label: 'Foot And Ankle', slug: 'foot-and-ankle-treatment-in-nagpur' },
        { label: 'Paediatric Orthopedics', slug: 'paediatric-orthopaedics-in-nagpur' },
        { label: 'Non Operative Spine Treatment', slug: 'non-operative-spine-treatment-in-nagpur' },
        { label: 'Hand And Microsurgery', slug: 'hand-and-microsurgery-in-nagpur' }
      ]
    }
  ];

  // Slugs used by the tab links in the HTML (each tab opens its own URL)
  kneeSlugs = KNEE_SLUGS;

  kneeTabs = [
    {
      title: 'Knee Replacement',
      description: 'Knee replacement is a surgical procedure to replace a worn out or damaged knee joint.',
      videoUrl: 'https://www.youtube.com/embed/dqtOQ2WnYBM?autoplay=1&mute=1&controls=0&loop=1&playlist=dqtOQ2WnYBM&modestbranding=1&showinfo=0',
      beforeImage: 'assets/images/knee/img-2.jpg',
      afterImage: 'assets/images/knee/replacement.png'
    },
    {
      title: 'ACL / PCL Tear',
      description: 'ACL/PCL tear involves ligament damage and may require surgical intervention.',
      videoUrl: 'https://www.youtube.com/embed/FV1Ympyt7c4?autoplay=1&mute=1&loop=1&controls=1&playlist=FV1Ympyt7c4',
      beforeImage: 'assets/images/acl-before.jpg',
      afterImage: 'assets/images/acl-after.jpg'
    },
    {
      title: 'Meniscus Tear',
      description: 'A meniscus tear is a common knee injury, especially among athletes.',
      videoUrl: 'https://www.youtube.com/embed/oX5uM7y0sog?autoplay=1&mute=1&loop=1&controls=1&playlist=oX5uM7y0sog',
      beforeImage: 'assets/images/meniscus-before.jpg',
      afterImage: 'assets/images/meniscus-after.jpg'
    },
    {
      title: 'Cartilage Injury',
      description: 'Cartilage injuries can cause joint pain and require various treatment options.',
      videoUrl: 'https://www.youtube.com/embed/vsZPCJSpdhg?autoplay=1&mute=1&loop=1&controls=1&playlist=vsZPCJSpdhg',
      beforeImage: 'assets/images/meniscus-before.jpg',
      afterImage: 'assets/images/meniscus-after.jpg'
    },
    {
      title: 'Knee Arthroscopy',
      description: 'Knee arthroscopy is a minimally invasive procedure used to diagnose and treat joint problems.',
      videoUrl: 'https://www.youtube.com/embed/WISQ6ovAgWs?autoplay=1&mute=1&loop=1&controls=1&playlist=WISQ6ovAgWs',
      beforeImage: 'assets/images/meniscus-before.jpg',
      afterImage: 'assets/images/meniscus-after.jpg'
    },
    {
      title: 'HTO',
      description: 'High Tibial Osteotomy (HTO) is a surgical procedure used to realign the knee joint.',
      videoUrl: "https://www.youtube.com/embed/3wIYSxuvQUs",
      beforeImage: 'assets/images/meniscus-before.jpg',
      afterImage: 'assets/images/meniscus-after.jpg'
    },
    {
      title: 'Knee Deformity',
      description: 'Knee deformities affect joint alignment and may require surgical correction.',
      videoUrl: 'https://www.youtube.com/embed/Z2furXxTFxU?autoplay=1&mute=1&loop=1&controls=1&playlist=Z2furXxTFxU',
      beforeImage: 'assets/images/meniscus-before.jpg',
      afterImage: 'assets/images/meniscus-after.jpg'
    },
    {
      title: 'Knee Arthritis',
      description: 'Knee arthritis causes inflammation and pain in the knee joint and is treated with various options.',
      videoUrl: 'https://www.youtube.com/embed/BBqjltHNOrc?autoplay=1&mute=1&loop=1&controls=1&playlist=BBqjltHNOrc',
      beforeImage: 'assets/images/meniscus-before.jpg',
      afterImage: 'assets/images/meniscus-after.jpg'
    }
  ];


  // Clicking a tab opens that service on its own URL (e.g. /knee-replacement-in-nagpur)
  selectTab(index: number): void {
    this.selectedTab = index;
    this.router.navigate(['/', KNEE_SLUGS[index]]);
  }


  constructor(private route: ActivatedRoute, private router: Router) {}

  ngOnInit(): void {
    // Slug URL -> select the matching tab
    this.route.data.subscribe(data => {
      this.isServicesPage = !data['slug']; // slug URL -> treatment page, /services -> list page
      const i = KNEE_SLUGS.indexOf(data['slug']);
      if (i !== -1) {
        this.selectedTab = i;
      }
    });

    // Old links like /knee?tab=2 -> redirect to the slug URL
    this.route.queryParams.subscribe(params => {
      if (params['tab'] !== undefined) {
        const i = +params['tab']; // convert string to number
        if (KNEE_SLUGS[i]) {
          this.selectedTab = i;
          this.router.navigate(['/', KNEE_SLUGS[i]], { replaceUrl: true });
        }
      }
    });
  }


}