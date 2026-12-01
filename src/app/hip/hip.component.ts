import { Component, OnInit } from '@angular/core';
import { SafeUrlPipe } from '../safe-url.pipe';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { HIP_SLUGS } from '../service-slugs';
import { ServiceFaqComponent } from '../service-faq/service-faq.component'; // ADDED: visible FAQ section

@Component({
  selector: 'app-hip',
  imports:[SafeUrlPipe,CommonModule,ServiceFaqComponent], // ADDED ServiceFaqComponent
  templateUrl: './hip.component.html',
  styleUrl: './hip.component.css'
})
export class HipComponent implements OnInit {

  selectedHipTab = 0;

  // Clicking a tab now opens that service on its own URL
  selectHipTab(index: number): void {
    this.selectedHipTab = index;
    this.router.navigate(['/', HIP_SLUGS[index]]);
  }

hipTabs = [
  {
    title: 'Total Hip Replacement',
    h1: 'Total Hip Replacement for Improved Joint Movement', // ADDED: page H1
    description: 'Total hip replacement is a surgical procedure where the hip joint is replaced by a prosthetic implant.',
    paragraph:' Total hip replacement is a life-enhancing surgery for those suffering from chronic hip pain or joint degeneration. It involves replacing the damaged joint with a prosthetic to restore movement and eliminate discomfort. Explore the treatment benefits and when this surgery is typically recommended.',
    videoUrl: "https://www.youtube.com/embed/i3iOYz24sXo",
    details: {
      types: [{ content: 'Posterior approach' }, { content: 'Anterior approach' }],
      benefits: ['Pain relief', 'Improved mobility', 'Enhanced quality of life'],
      whenToUse: ['Severe arthritis', 'Hip fractures', 'Failed previous treatments']
    },
    beforeImage: 'assets/images/knee/hip1.jpg',
    afterImage: 'assets/images/knee/slider-2.jpg'
  },
  {
    title: 'Hemi Replacement',
    h1: 'Hemi Hip Replacement for Improved Mobility', // ADDED: page H1
    description: 'Hemiarthroplasty involves replacing one half of the hip joint, usually the femoral head.',
    paragraph:' Hemi hip replacement involves replacing only the femoral head, typically used for certain types of fractures or localized arthritis. Its less invasive than total replacement and helps maintain function. Learn about treatment benefits and key considerations for this procedure below.',
    videoUrl: "https://www.youtube.com/embed/AyLiwVajNi8",
    details: {
      types: [{ content: 'Unipolar' }, { content: 'Bipolar' }],
      benefits: ['Faster recovery', 'Less invasive than total replacement'],
      whenToUse: ['Fractures in elderly', 'Non-functional femoral head']
    },
    beforeImage: 'assets/images/knee/Hemi Replacement1.webp',
    afterImage: 'assets/images/knee/Hemi-Replacement.jpg'
  },
  {
    title: 'AVN Hip',
    h1: 'AVN Hip Treatment to Improve Joint Function', // ADDED: page H1
    description: 'Avascular necrosis (AVN) of the hip occurs when blood supply to the femoral head is disrupted.',
    paragraph:'Avascular Necrosis (AVN) of the hip occurs when blood flow to the femoral head is reduced, leading to bone collapse. Early diagnosis is critical to avoid joint destruction. Understand the treatment options and signs that indicate the need for medical care.',
    videoUrl: "https://www.youtube.com/embed/z9AirIq0Yno",
    details: {
      types: [{ content: 'Core decompression' }, { content: 'Bone grafting' }],
      benefits: ['Pain reduction', 'Prevent joint collapse'],
      whenToUse: ['Stage I/II AVN', 'Non-traumatic AVN']
    },
    beforeImage: 'assets/images/knee/avn1.png',
    afterImage: 'assets/images/knee/avn.jpg'
  },
  {
    title: 'Pelvi Acetabular Fracture',
    h1: 'Pelvic and Acetabular Fracture Management for Better Recovery', // ADDED: page H1
    description: 'These are complex fractures involving the pelvis and socket of the hip joint.',
    paragraph:'Pelvi-acetabular fractures are complex injuries involving the hip socket and surrounding bones, often resulting from high-impact trauma. Proper surgical management is crucial for restoring mobility and function. Review the treatment protocols and recovery benefits below.',
    videoUrl: "https://www.youtube.com/embed/d4_R7y-c7LU",
    details: {
      types: [{ content: 'Open Reduction and Internal Fixation (ORIF)' }],
      benefits: ['Stable fixation', 'Restore hip anatomy'],
      whenToUse: ['Severe trauma', 'Fractures with joint displacement']
    },
    beforeImage: 'assets/images/knee/Pelvi1.jpg',
    afterImage: 'assets/images/knee/Pelvi.jpg'
  },
  {
    title: 'Core Decompression Hip',
    h1: 'Core Decompression Treatment for Early-Stage Hip AVN', // ADDED: page H1
    description: 'Core decompression is used to relieve pressure and restore blood flow in early-stage AVN.',
    paragraph:' Core decompression is a surgical procedure used in early-stage AVN to reduce pressure and promote healing in the femoral head. It can delay or prevent the need for a total hip replacement. Learn more about how this treatment helps and when it is most effective.',
    videoUrl: "https://www.youtube.com/embed/yvJHLm4QcN8",
    details: {
      types: [{ content: 'Drilling small channels' }],
      benefits: ['Delays or avoids joint replacement'],
      whenToUse: ['Early AVN', 'Persistent hip pain']
    },
    beforeImage: 'assets/images/knee/Core.webp',
    afterImage: 'assets/images/knee/hip.jpg'
  }
];

 constructor(private route: ActivatedRoute, private router: Router) {}

  ngOnInit(): void {
    // Slug URL -> select the matching tab
    this.route.data.subscribe(data => {
      const i = HIP_SLUGS.indexOf(data['slug']);
      if (i !== -1) {
        this.selectedHipTab = i;
      }
    });

    // Old links like /hip?tab=2 -> redirect to the slug URL
    this.route.queryParams.subscribe(params => {
      if (params['tab'] !== undefined) {
        const i = +params['tab']; // select tab based on URL
        if (HIP_SLUGS[i]) {
          this.selectedHipTab = i;
          this.router.navigate(['/', HIP_SLUGS[i]], { replaceUrl: true });
        }
      }
    });
  }
}