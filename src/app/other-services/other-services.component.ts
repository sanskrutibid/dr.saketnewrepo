import { Component, OnInit } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { SafeUrlPipe } from '../safe-url.pipe';
import { OTHER_SERVICE_SLUGS } from '../service-slugs';
import { ServiceFaqComponent } from '../service-faq/service-faq.component'; // ADDED: visible FAQ section

@Component({
  selector: 'app-other-services',
  standalone: true,
  imports: [CommonModule, SafeUrlPipe, RouterLink, ServiceFaqComponent], // ADDED ServiceFaqComponent
  templateUrl: './other-services.component.html',
  styleUrl: './other-services.component.css',
})
export class OtherServicesComponent implements OnInit {
  services: any[] = [];
  slugs = OTHER_SERVICE_SLUGS;
  selectedIndex = 0;

  constructor(private route: ActivatedRoute, private router: Router) {
    this.services = [
      {
        title: 'Fracture And Trauma',
        h1: 'Fracture Management For Better Healing And Recovery', // ADDED: page H1
        video: "https://www.youtube.com/embed/kTa_Pj8-DfA",
        what: 'Fracture and trauma care involves the diagnosis and treatment of broken bones and related injuries caused by accidents, falls, or sports injuries. These injuries can range from simple hairline fractures to complex compound fractures involving multiple bones and joints.',
        why: 'Prompt and precise fracture management ensures optimal healing and prevents long-term deformity, disability, or chronic pain. Consulting early helps reduce complications such as improper bone alignment, infections, or joint stiffness.',
        how: 'After diagnostic imaging (X-ray/CT), the fracture is assessed for severity and displacement. Treatment may involve casting, splinting, or surgical intervention like internal fixation with plates, screws, or rods. Post-treatment physiotherapy is essential for full recovery.',
        benefits: ['Restores bone alignment and function',
          'Prevents deformity and long-term disability',
          'Enables faster return to normal activities',
          'Minimizes chronic pain risks'],
        before: 'assets/images/knee/fracture.jpg',
        after: 'assets/images/knee/fracture1.jpg',
        beforecontent:'Patients with fractures or traumatic injuries often experience sudden, intense pain, loss of mobility, and anxiety about their ability to recover or return to normal life. The fear of long-term complications or deformity adds emotional distress. Everyday activities like walking, lifting objects, or even sleeping become difficult.',
        aftercontent:'Following proper orthopedic intervention, patients typically regain mobility and function in the affected area. Pain subsides significantly, and emotional confidence returns. With physiotherapy and follow-up care, most individuals resume daily routines with renewed independence and strength.'
      },
      {
        title: 'Foot And Ankle',
        h1: 'Foot And Ankle Care For Better Movement And Stability', // ADDED: page H1
        video: "https://www.youtube.com/embed/Wxr5IvSoYdI",
        what: 'Foot and ankle treatments address conditions such as ligament injuries, bunions, flat feet, plantar fasciitis, and Achilles tendon disorders. These areas bear significant weight, making them vulnerable to injuries and chronic conditions.',
        why: 'Ignoring foot and ankle pain can lead to mobility issues, gait abnormalities, or arthritis. An orthopedic evaluation ensures that underlying biomechanical issues are corrected early.',
        how: 'Diagnosis includes physical examination, gait analysis, and imaging. Treatments may include orthotics, physiotherapy, PRP injections, or minimally invasive surgery for severe deformities or tendon issues.',
        benefits: ['Reduces pain during walking or standing',
          'Restores mobility and posture',
          'Prevents long-term complications like arthritis',
          'Personalized orthotic and surgical solutions'],
        before: 'assets/images/knee/foot.jpg',
        after: 'assets/images/knee/foot1.jpg',
         beforecontent:'Foot and ankle disorders often lead to persistent pain during walking or standing, causing patients to limp or avoid movement. The discomfort may lead to poor posture or hip/back issues, and can affect confidence, especially in active individuals.',
        aftercontent:'After treatment or surgery, patients commonly report substantial relief from pain and improved gait. The ability to walk comfortably, wear normal shoes, and participate in physical activity leads to a boost in self-esteem and overall quality of life.'
      },
      {
        title: 'Paediatric Orthopaedics',
        h1: 'Specialized Orthopaedic Care For Growing Children', // ADDED: page H1
        video: "", // REMOVED: old YouTube link expired
        what: 'Paediatric orthopaedics involves the management of musculoskeletal issues in children, including congenital deformities (clubfoot), limb length discrepancies, scoliosis, and developmental hip dysplasia.',
        why: 'Children’s bones grow and adapt, so early intervention can correct or prevent deformities. Ignoring such issues may lead to lifelong functional problems.',
        how: 'Treatment may involve observation, casting, bracing, or surgical correction depending on severity and age. Growth monitoring is crucial, as many treatments are time-sensitive during bone development.',
        benefits: ['Corrects deformities early',
          'Ensures proper bone development',
          'Promotes pain-free movement and activity',
          'Reduces the need for major surgeries later'],
        before: 'assets/images/knee/Paediatric.jpg',
        after: 'assets/images/knee/Paediatric1.png',
        beforecontent:'Parents often feel helpless when their child struggles with a congenital or developmental orthopedic issue. Children may suffer from awkward walking, difficulty in playing, or noticeable deformities that affect their confidence and motor skills.',
        aftercontent:'Post-treatment, parents notice improved physical function and a boost in their child’s confidence. The child becomes more active, socially engaged, and developmentally on par with peers. Emotionally, the family feels relieved and hopeful for the future.'
     },
      {
        title: 'Non-Operative Spine Treatment',
        h1: 'Non-Surgical Treatment For Spine Conditions', // ADDED: page H1
        video: "https://www.youtube.com/embed/8hCQQh-GDl4",
        what: 'This approach treats back and neck pain without surgery using targeted therapies like physiotherapy, spinal injections, dry needling, traction, and postural training.',
        why: 'Most spinal issues (like disc bulge, sciatica, or spondylosis) do not need surgery. Early conservative treatment helps manage pain, prevent progression, and avoid surgical risks.',
        how: 'Personalized programs are developed after MRI/clinical analysis. Treatments may involve muscle strengthening, nerve mobilization, ergonomic correction, and injections to reduce inflammation.',
        benefits: ['Avoids surgery with similar outcomes',
          'Long-term pain relief and mobility',
          'Targets root causes like posture or weak muscles',
          'Reduces medication dependency'],
        before: 'assets/images/knee/spine.jpg',
        after: 'assets/images/knee/spine1.jpg',
        beforecontent:'Patients with chronic back or neck pain often feel trapped in a cycle of discomfort, sleepless nights, and reduced productivity. It can also cause emotional distress, fear of surgery, and dependency on painkillers.',
        aftercontent:'With non-surgical treatments like physiotherapy, injections, and lifestyle modifications, most patients experience significant pain relief. They regain posture, flexibility, and daily function—without the trauma of surgery. Emotionally, they feel empowered and optimistic about long-term spinal health.'
          },
      {
        title: 'Hand And Microsurgery',
        h1: 'Hand Reconstruction And Microsurgery For Improved Function', // ADDED: page H1
        video: "https://www.youtube.com/embed/zoNedgJrBgg",
        what: 'Hand and microsurgery deals with injuries, deformities, and nerve disorders in the hands, such as tendon cuts, nerve compression (carpal tunnel), and congenital hand issues.',
        why: 'Hands are vital for daily functioning. Early specialist intervention prevents permanent stiffness, nerve damage, and improves cosmetic and functional outcomes.',
        how: 'Microsurgery involves high-precision procedures using microscopes and fine instruments. Conditions like nerve injuries or tendon ruptures are repaired through delicate operations, followed by rehabilitation.',
        benefits: ['Restores hand movement and strength',
          'Reduces scarring and improves appearance',
          'Prevents nerve damage and muscle atrophy',
          'Essential for injuries involving fine motor function'],
        before: 'assets/images/knee/hand.jpg',
        after: 'assets/images/knee/hand1.png',
         beforecontent:'Hand injuries or nerve conditions can severely impair basic tasks like writing, eating, or typing, leading to frustration and a sense of dependency. Many patients fear losing dexterity permanently.',
        aftercontent:'Post-surgery, patients often regain fine motor skills and hand strength. The restored functionality brings immense relief, independence, and improved ability to perform personal and professional activities with ease.'
      }
    ];
  }

  ngOnInit(): void {
    // Slug URL -> show the matching service
    this.route.data.subscribe(data => {
      const i = this.slugs.indexOf(data['slug']);
      if (i !== -1) {
        this.selectedIndex = i;
      }
    });

    // Old links like /other-services?tab=2 -> redirect to the slug URL
    this.route.queryParams.subscribe(params => {
      if (params['tab'] !== undefined) {
        const i = +params['tab'];
        if (this.slugs[i]) {
          this.selectedIndex = i;
          this.router.navigate(['/', this.slugs[i]], { replaceUrl: true });
        }
      }
    });
  }

}