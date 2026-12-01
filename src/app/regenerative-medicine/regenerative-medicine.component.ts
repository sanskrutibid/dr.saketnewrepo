import { Component, OnInit } from '@angular/core';
import { SafeUrlPipe } from '../safe-url.pipe';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { REGENERATIVE_SLUGS } from '../service-slugs';
import { ServiceFaqComponent } from '../service-faq/service-faq.component'; // ADDED: visible FAQ section

@Component({
  selector: 'app-regenerative-medicine',
  standalone: true,
  imports: [CommonModule, SafeUrlPipe, RouterLink, ServiceFaqComponent], // ADDED ServiceFaqComponent
  templateUrl: './regenerative-medicine.component.html',
  styleUrl: './regenerative-medicine.component.css'
})

export class RegenerativeMedicineComponent implements OnInit {

  treatments: any[] = [];
  slugs = REGENERATIVE_SLUGS;
  selectedIndex = 0;

  constructor(private route: ActivatedRoute, private router: Router) {
    this.treatments = [
      {
        title: 'PRP',
        h1: 'PRP Therapy for Joint Pain and Injury Management', // ADDED: page H1
        video: 'https://www.youtube.com/embed/bYyZxuAGw2c',
        what: `PRP (Platelet-Rich Plasma) therapy is a cutting-edge regenerative technique where a concentration of the patient’s own platelets is used to accelerate healing of injured tendons, ligaments, muscles, and joints. Platelets are best known for their clotting ability, but they also contain growth factors that can trigger cell reproduction and stimulate tissue regeneration in the treated area. This therapy uses the body’s natural healing process to repair damaged cartilage, tendons, and ligaments.`,
        how: `The process begins by drawing a small amount of the patient’s blood, which is then placed in a centrifuge. This machine spins the blood at a high speed to separate its components. The concentrated platelets, rich in healing growth factors, are then collected and injected directly into the site of injury or inflammation. The entire procedure usually takes less than an hour and is minimally invasive with very few side effects.`,
        benefits: [
          'Accelerates natural healing',
          'Minimally invasive and outpatient-based',
          'Reduces the need for anti-inflammatories or stronger medication',
          'Improves joint function and reduces pain'
        ],
        beforeImage: 'assets/images/knee/prp1.webp',
        before:'The patient experienced chronic knee pain and swelling due to early-stage osteoarthritis, limiting mobility and daily activity.',
        afterImage: 'assets/images/knee/prp.webp',
        after:'Noticeable reduction in joint inflammation and improved knee range of motion after three PRP sessions. Patient reported a significant drop in pain and resumed light exercises.'
      },
      {
        title: 'GFC',
        h1: 'GFC Therapy for Orthopaedic Pain Management', // ADDED: page H1
        video: "https://www.youtube.com/embed/fYSM7HFahcQ",
        what: `GFC (Growth Factor Concentrate) therapy is an advanced form of PRP that isolates and concentrates only the most effective regenerative growth factors from your blood. These growth factors are instrumental in the repair and regeneration of injured tissues. This therapy is gaining popularity for treating chronic pain, joint conditions, and even skin and hair rejuvenation.`,
        how: `A sample of the patient's blood is collected and processed in a specialized kit that extracts only the purest and most potent growth factors. These are then injected directly into the affected area to stimulate healing and cellular regeneration. The technique is refined, safe, and requires no additives, making it highly biocompatible.`,
        benefits: [
          'Highly concentrated growth factors for faster results',
          'Effective for hair loss, joint repair, and skin rejuvenation',
          'Quick recovery with virtually no downtime',
          'Natural and safe as it uses your own blood components'
        ],
        beforeImage: 'assets/images/knee/gfc.jpg',
        before:'Severe hair thinning with reduced follicular activity. The scalp appeared patchy with visible gaps in the hairline.',
        afterImage: 'assets/images/knee/gfc1.jpg',
        after:'After undergoing 4 GFC treatments, the scalp shows increased hair density, healthier hair strands, and restoration of the frontal hairline.'
      },
      {
        title: 'GOLDIC',
        h1: 'GOLDIC Therapy for Orthopaedic Pain Management', // ADDED: page H1
        video: "https://www.youtube.com/embed/Xpl-iwuqWlc",
        what: `GOLDIC (Gold Induced Cytokine Therapy) is a highly innovative treatment that enhances the body’s ability to fight inflammation and regenerate damaged tissues. It uses specially treated gold particles to activate anti-inflammatory cytokines in your blood, significantly reducing chronic pain and improving joint function. It is a personalized cell therapy with impressive results for orthopedic and degenerative conditions.`,
        how: `The treatment involves drawing the patient’s blood and incubating it with gold particles in a special syringe. This triggers the production of anti-inflammatory and regenerative cytokines. The conditioned serum is then extracted and injected into the affected area. The gold does not enter the body — it simply enhances the healing potential of your blood. This process is typically repeated over multiple sessions for optimal results.`,
        benefits: [
          'Strong anti-inflammatory response',
          'Effective in treating arthritis and chronic joint pain',
          'Long-lasting effects after therapy',
          'Completely autologous with no foreign chemicals'
        ],
        beforeImage: 'assets/images/knee/goldic.webp',
        before:'Patient had advanced joint stiffness and inflammation due to rheumatoid arthritis. The joint area appeared swollen with restricted flexibility.',
        afterImage: 'assets/images/knee/goldic1.webp',
        after:'Post-treatment, the joint shows reduced swelling, increased range of motion, and improved day-to-day joint comfort with lower reliance on pain medication.'
      },
      {
        title: 'Adipose Stem Cell Therapy',
        h1: 'Adipose Stem Cell Therapy for Joint Function Support', // ADDED: page H1
        video: "https://www.youtube.com/embed/e_xQW2P44Vg",
        what: `Adipose Stem Cell Therapy is a revolutionary treatment that uses stem cells derived from the patient's fat tissue. These mesenchymal stem cells have the ability to transform into a variety of cell types, enabling them to repair damaged tissues, reduce inflammation, and regenerate cartilage. It is a powerful option for patients with degenerative joint disease or those seeking alternatives to surgery.`,
        how: `The process starts with a mini liposuction procedure under local anesthesia to collect a small amount of adipose (fat) tissue. This tissue is processed in a sterile lab environment to isolate stem cells. The resulting stem cell-rich solution is then injected into the targeted joint or tissue. Since the cells are from the patient’s own body, the risk of rejection is extremely low.`,
        benefits: [
          'Harnesses your body’s natural repair mechanism',
          'Promotes regeneration in joints, tendons, and soft tissues',
          'Minimally invasive and outpatient-based',
          'May delay or eliminate the need for surgery'
        ],
        beforeImage: 'assets/images/knee/stem.jpg',
        before:'Hip cartilage damage and degeneration caused pain during walking and stair climbing. X-rays showed narrowing of joint space.',
        afterImage: 'assets/images/knee/stem1.jpg',
        after:'Cartilage regeneration helped widen joint spacing and relieve pressure. The patient experienced improved gait and delayed the need for hip replacement surgery.'
      }
    ];
    
  }

  selectedPanel: number | null = null;

 
  ngOnInit(): void {
    // Slug URL -> show the matching treatment
    this.route.data.subscribe(data => {
      const i = this.slugs.indexOf(data['slug']);
      if (i !== -1) {
        this.selectedIndex = i;
      }
    });

    // Old links like /regenerative?panel=1 -> redirect to the slug URL
    this.route.queryParams.subscribe(params => {
      if (params['panel'] !== undefined) {
        this.selectedPanel = +params['panel'];
        if (this.slugs[this.selectedPanel]) {
          this.selectedIndex = this.selectedPanel;
          this.router.navigate(['/', this.slugs[this.selectedPanel]], { replaceUrl: true });
        }
      }
    });
  }
 
}