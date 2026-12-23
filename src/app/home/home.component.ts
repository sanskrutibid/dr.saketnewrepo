import { CommonModule, DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  ElementRef,
  HostListener,
  Inject,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
  ViewChild
} from '@angular/core';
import { RouterModule } from '@angular/router';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import {
  faCalendarPlus,
  faEye,
  faPhone,
  faQuoteLeft,
  faStar,
  faStarHalfAlt
} from '@fortawesome/free-solid-svg-icons';
import { faChevronLeft, faChevronRight } from '@fortawesome/free-solid-svg-icons';
import { MatIconModule } from '@angular/material/icon';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';
import {
  faPersonWalking,
  faPersonRunning,
  faHospital,
  faBone,
  faBedPulse,
  faUserInjured
} from '@fortawesome/free-solid-svg-icons';

type CircleItem = {
  image: string;
  title: string;
  target: number;
  current: number;
};

interface CrewMember {
  name: string;
  role: string;
  img: string;
  alt: string;
  title: string;
  width: number;
  height: number;
}

@Component({
  selector: 'app-home',
  imports: [
    CommonModule,
    RouterModule,
    FontAwesomeModule,
    MatIconModule
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit, AfterViewInit, OnDestroy {

  currentTestimonialIndex = 0;
  private testimonialTimer: any;

  ngOnInit(): void {
    // Timers are browser-only: on the server (prerender) they would keep
    // the app "unstable" and block the build.
    if (!this.isBrowser) {
      return;
    }

    this.startTestimonialAutoSlide();

    this.updateCrewCarousel(0);

    this.autoScrollInterval = setInterval(() => {
      this.next();
    }, 3000);
  }

  startTestimonialAutoSlide(): void {
    this.stopTestimonialAutoSlide();

    if (!this.isBrowser) {
      return;
    }

    this.testimonialTimer = setInterval(() => {
      this.nextTestimonial();
    }, 1500);
  }

  stopTestimonialAutoSlide(): void {
    if (this.testimonialTimer) {
      clearInterval(this.testimonialTimer);
      this.testimonialTimer = null;
    }
  }

  // Added to fix testimonial hover error
  onTestimonialHoverStart(): void {
    this.stopTestimonialAutoSlide();
  }

  // Added to fix testimonial hover error
  onTestimonialHoverEnd(): void {
    this.startTestimonialAutoSlide();
  }

  nextTestimonial(): void {
    this.currentTestimonialIndex =
      (this.currentTestimonialIndex + 1) % this.testimonials.length;
  }

  prevTestimonial(): void {
    this.currentTestimonialIndex =
      (this.currentTestimonialIndex - 1 + this.testimonials.length) %
      this.testimonials.length;
  }

  get visibleTestimonials() {
    const result = [];
    const count = Math.min(3, this.testimonials.length);

    for (let offset = 0; offset < count; offset++) {
      const idx =
        (this.currentTestimonialIndex + offset) %
        this.testimonials.length;

      result.push(this.testimonials[idx]);
    }

    return result;
  }

  setTestimonialIndex(index: number): void {
    this.currentTestimonialIndex = index;
    this.startTestimonialAutoSlide();
  }

  ngOnDestroy(): void {
    this.stopTestimonialAutoSlide();

    if (this.autoScrollInterval) {
      clearInterval(this.autoScrollInterval);
    }

    this.statIntervals.forEach(id => clearInterval(id));
    this.statIntervals = [];
  }

  faQuoteLeft = faQuoteLeft;
  faStar = faStar;
  faStarHalfAlt = faStarHalfAlt;
  faCalendar = faCalendarPlus;
  faChevronLeft = faChevronLeft;
  faChevronRight = faChevronRight;
  faEye = faEye;
  faCalendarPlus = faCalendarPlus;
  faWhatsapp = faWhatsapp;
  faPhone = faPhone;

  faWalking = faPersonWalking;
  faRunning = faPersonRunning;
  faHospital = faHospital;
  faBone = faBone;
  faProcedures = faBedPulse;
  faUserInjured = faUserInjured;

  activeTab = 0;

  angle = 0;
  distance = 200;

  testimonials = [
    {"id":1,"name":"Jyoti Meshram","rating":5,"date":"a month ago","treatment":"NSH Hospital Patient","text":"Consultant dr. Saket mundhada sir best orthologist and their treatment is excellent 👍 good performance NSH team and Nursing staff my happy experience with all doctors and caring unit","initial":"J","avatarBg":"#673ab7"},
    {"id":3,"name":"Patient Review","rating":5,"date":"a month ago","treatment":"Leg Fracture Treatment","text":"I visited NSH hospital for Leg fracture consultant dr saket mundhada sir immediately treatment started dr saket sir very knowledgeable and made sure that very good treatment options. the hospital atmosphere was good and nurses,wardboy and suvidha service good. Wishing fast and good quality progress of this hospital.","initial":"N","avatarBg":"#009688"},
    {"id":4,"name":"Pramod Sahu","rating":5,"date":"Recent Review","treatment":"Right Tibia Femur Implant Removal Surgery","text":"Namste, Hmra naam pramod sahu hai hm pichale 4 din se NSH Hospital me admit hai yahaper Hmra ilaaz Dr saket mundhada Saheb kar rhe hai, Hmra opretion hua hai Right Tibia Femur implant Removal surgery hui hai saket sir ne hme bola tha opretion ke baad apko aaram ho jayega aur aj hme bahut aaram hai sir apka bahut bahut dhanyawad sir bahut ache hai hme hmari bhasha me samjaye hai ,aur ye hospital ke karmchari b bahut jada ache hai hmlog bahut khush hokar ja rahe hai aur subko bolenge doctor Sahab saket sir ko kuch problem rahi to जरूर bataye ga dhanyawad","initial":"P","avatarBg":"#4caf50"},
    {
      id: 5,
      name: 'Aman',
      rating: 5,
      date: '4 months ago',
      treatment: 'Knee Replacement',
      text: "Hello, my name is Aman. My father was having a lot of knee pain, so we decided to meet Dr. Saket Mundhada. From the first visit, he made us feel comfortable and explained everything in a very simple way. We never felt confused or rushed. My father's knee replacement surgery went well, and now he is walking much better than before. Seeing him walk without so much pain makes us really happy. Thank you, doctor, for taking such good care of him. We are grateful and would definitely recommend Dr. Saket Mundhada as the Best Joint Replacement Surgeon Nagpur",
      initial: 'A',
      avatarBg: '#673ab7'
    },
    {
      id: 6,
      name: 'Sulochana Tabutwale',
      rating: 5,
      date: 'Recent Review',
      treatment: 'Patient Feedback',
      text: "The whole treatment process was smooth because Dr.Saket Mundhada explained everything clearly.He made sure I understood what to expect and supported me during my recovery. I am happy with my experience and thankful for his care .Thank u so much Doctor ❤️",
      initial: 'S',
      avatarBg: '#009688'
    },
    {
      id: 2,
      name: 'Alka Rahangdale',
      patientName: 'Dinesh Katre',
      rating: 5,
      date: 'a month ago',
      treatment: 'Patient Relative Feedback',
      text: 'My patient\'s name is Dinesh Katre. He is being treated by Dr. Saket Munda Sir. He is feeling good and comfortable. Thank you all, Dr. and thank you all the staff. Aunty, everything is fine.',
      initial: 'A',
      avatarBg: '#e91e63'
    }
  ];

  gallerySpin(next: boolean): void {
    this.angle += next ? 40 : -40;
  }

  tabs = [
    {
      title: 'KNEE REPLACEMENT',
      icon: 'assets/images/icon/1.gif',
      mainImage: 'assets/images/icon/knee-r-1.png',
      description:
        'Knee replacement surgery is performed to relieve pain and restore mobility in patients with damaged knee joints due to arthritis or injury. It includes total, partial, and robotic-assisted techniques tailored to patient needs.',

      subpoint1: `Total Knee Replacement`,
      subpointimg1: 'assets/images/icon/total.png',
      subpointdetail1:
        `Complete joint replacement with artificial implants for full function.`,

      subpoint2: `Partial Knee Replacement`,
      subpointimg2: 'assets/images/icon/partial.png',
      subpointdetail2:
        `Replaces only the damaged part, preserving healthy bone for quicker recovery..`,

      subpoint3: `Robotic Knee Replacement`,
      subpointimg3: 'assets/images/icon/robotic.png',
      subpointdetail3:
        `Uses robotic technology for precise implant placement and better outcomes.`,

      link: '/services'
    },

    {
      title: 'HIP REPLACEMENT',
      icon: 'assets/images/icon/hip.gif',
      mainImage: 'assets/images/icon/Hip-r-1.png',
      description:
        'Hip replacement surgery is designed to relieve pain and restore mobility in individuals suffering from severe hip joint damage, often due to arthritis, fractures, or other conditions. It includes total, partial, and robotic-assisted approaches.',

      subpoint1: `Total Hip Replacement`,
      subpointimg1: 'assets/images/icon/hip-total.png',
      subpointdetail1:
        `Replaces the entire hip joint with artificial components for maximum pain relief and mobility.`,

      subpoint2: `Partial Hip Replacement`,
      subpointimg2: 'assets/images/icon/hip-partial.png',
      subpointdetail2:
        `Only the damaged part of the hip joint is replaced, usually the femoral head.`,

      subpoint3: `Robotic Hip Replacement`,
      subpointimg3: 'assets/images/icon/hip-robotic.png',
      subpointdetail3:
        `Robotic assistance allows for precise alignment and optimal implant positioning.`,

      link: '/hip'
    },

    {
      title: 'SHOULDER REPLACEMENT',
      icon: 'assets/images/icon/s-1.gif',
      mainImage: 'assets/images/icon/shoulder-r-1.png',
      description:
        "Shoulder replacement surgery aims to relieve chronic pain and restore motion by replacing damaged parts of the shoulder joint. It includes total, reverse, and hemi shoulder replacement options based on the patient's condition.",

      subpoint1: `Total Shoulder Replacement`,
      subpointimg1: 'assets/images/icon/shoulder-total.png',
      subpointdetail1:
        `Replaces both the ball and socket of the shoulder with artificial implants for restored mobility.`,

      subpoint2: `Reverse Shoulder Replacement`,
      subpointimg2: 'assets/images/icon/shoulder-reverse.png',
      subpointdetail2:
        `Ideal for patients with torn rotator cuffs; the ball and socket positions are reversed for better function.`,

      subpoint3: `Hemi Shoulder Replacement`,
      subpointimg3: 'assets/images/icon/shoulder-hemi.png',
      subpointdetail3:
        `Only the head of the humerus (upper arm bone) is replaced, typically after fractures.`,

      link: '/shoulder'
    },

    {
      title: 'KNEE ARTHROSCOPY',
      icon: 'assets/images/icon/knee-ortho.gif',
      mainImage: 'assets/images/icon/knee-ortho.png',
      description:
        'Knee arthroscopy is a minimally invasive surgical procedure used to diagnose and treat various knee joint problems through small incisions, ensuring faster recovery and less pain.',

      subpoint1: `ACL/PCL Injury`,
      subpointimg1: 'assets/images/icon/knee-orthoscopy-1.jpg',
      subpointdetail1:
        `Treatment for ligament tears to restore knee stability and function.`,

      subpoint2: `Meniscus Injury`,
      subpointimg2: 'assets/images/icon/knee-orthoscopy-2.png',
      subpointdetail2:
        `Repair or remove the torn meniscus to relieve pain and improve movement.`,

      subpoint3: `Cartilage Injury`,
      subpointimg3: 'assets/images/icon/knee-orthoscopy-3.png',
      subpointdetail3:
        `Treats damaged cartilage to reduce joint friction and prevent arthritis.`,

      subpoint4: `Recurrent Patella Dislocation`,
      subpointimg4: 'assets/images/icon/knee-orthoscopy-4.png',
      subpointdetail4:
        `Surgical realignment to stabilize the kneecap and prevent dislocations.`,

      subpoint5: `Multi-Ligament Knee Injury`,
      subpointimg5: 'assets/images/icon/knee-orthoscopy-5.png',
      subpointdetail5:
        `Reconstruction of multiple ligaments for complex knee instability cases.`,

      link: '/services'
    },

    {
      title: 'SHOULDER ARTHROSCOPY',
      icon: 'assets/images/icon/shoulder-ortho.gif',
      mainImage: 'assets/images/icon/shoulder-orth-1.png',
      description:
        'Shoulder arthroscopy is a minimally invasive procedure used to diagnose and treat shoulder joint issues with precision, resulting in faster recovery and minimal discomfort.',

      subpoint1: `Shoulder Dislocation`,
      subpointimg1: 'assets/images/icon/shoulder-orthoscopy-1.png',
      subpointdetail1:
        `Treatment to stabilize the shoulder and prevent future dislocations.`,

      subpoint2: `Bankart Surgery`,
      subpointimg2: 'assets/images/icon/shoulder-orthoscopy-2.png',
      subpointdetail2:
        `Repairs torn labrum to restore shoulder stability after dislocation.`,

      subpoint3: `Rotator Cuff Tear`,
      subpointimg3: 'assets/images/icon/shoulder-orthoscopy-4.png',
      subpointdetail3:
        `Surgical repair of torn tendons to regain strength and range of motion.`,

      subpoint4: `Frozen Shoulder`,
      subpointimg4: 'assets/images/icon/shoulder-orthoscopy-3.jpg',
      subpointdetail4:
        `Arthroscopic release of stiff tissues to improve mobility.`,

      subpoint5: `Shoulder Impingement`,
      subpointimg5: 'assets/images/icon/shoulder-orthoscopy-5.png',
      subpointdetail5:
        `Removal of bone spurs and inflamed tissue to relieve pain and improve function.`,

      link: '/shoulder'
    },

    {
      title: 'REGENERATIVE MEDICINE',
      icon: 'assets/images/icon/regeneratives.gif',
      mainImage: 'assets/images/icon/rege.png',
      description:
        'Regenerative medicine focuses on restoring damaged tissues using the body’s natural healing processes. It includes advanced therapies that enhance recovery and reduce the need for surgery.',

      subpoint1: `PRP (Platelet Rich Plasma)`,
      subpointimg1: 'assets/images/icon/reg-1.png',
      subpointdetail1:
        `Uses patient's own platelets to accelerate healing of injured tissues.`,

      subpoint2: `GFC (Growth Factor Concentrate)`,
      subpointimg2: 'assets/images/icon/reg-2.png',
      subpointdetail2:
        `Concentrated growth factors promote rapid tissue repair and regeneration.`,

      subpoint3: `GOLDIC Therapy`,
      subpointimg3: 'assets/images/icon/reg-3.png',
      subpointdetail3:
        `Anti-inflammatory serum therapy to treat chronic joint and tendon issues.`,

      subpoint4: `Stem Cell Therapy`,
      subpointimg4: 'assets/images/icon/regenerative-4.jpg',
      subpointdetail4:
        `Harnesses stem cells to regenerate cartilage, tendons, and damaged tissues.`,

      link: '/regenerative'
    },

    {
      title: 'JOINT PRESERVATION',
      icon: 'assets/images/icon/joint.gif',
      mainImage: 'assets/images/icon/joint.png',
      description:
        'Joint preservation techniques aim to delay or prevent joint replacement by correcting deformities, redistributing weight, and promoting natural healing of the joint.',

      subpoint1: `HTO (High Tibial Osteotomy)`,
      subpointimg1: 'assets/images/icon/joint-1.png',
      subpointdetail1:
        `Realigns the knee joint to relieve pressure and delay arthritis progression.`,

      subpoint2: `DFO (Distal Femoral Osteotomy)`,
      subpointimg2: 'assets/images/icon/joint-2.jpg',
      subpointdetail2:
        `Corrects femoral deformities and redistributes weight across the knee joint.`,

      subpoint3: `PFO (Proximal Femoral Osteotomy)`,
      subpointimg3: 'assets/images/icon/joint-3.png',
      subpointdetail3:
        `Surgical correction of hip alignment to improve function and reduce pain.`,

      subpoint4: `Complex Intra-Articular Fracture Surgery`,
      subpointimg4: 'assets/images/icon/joint-4.png',
      subpointdetail4:
        `Reconstructs complex joint fractures to preserve mobility and prevent arthritis.`,

      link: '/other-services'
    }
  ];

  selectTab(index: number): void {
    this.activeTab = index;
  }

  /*
   * Counters: only figures the site already uses elsewhere
   * (15+ years, 2,000+ joint replacements, 800+ arthroscopies).
   * Awards and "happy patients" counters removed (no source).
   * Final values are the initial values so the prerendered HTML
   * prints the real number; the count-up runs in the browser only.
   * The doctor still has to confirm these numbers (owner-inputs item 1).
   */
  stats = [
    {
      label: 'Years in Practice',
      target: 15,
      currentValue: 15,
      icon: 'fas fa-award'
    },
    {
      label: 'Joint Replacements',
      target: 2000,
      currentValue: 2000,
      icon: 'fas fa-heart-pulse'
    },
    {
      label: 'Arthroscopies',
      target: 800,
      currentValue: 800,
      icon: 'fas fa-wave-square'
    }
  ];

  private statIntervals: any[] = [];

  private animated = false;

  groupedTestimonials: any[] = [];

  @ViewChild('achievementsSection', { static: true })
  sectionRef!: ElementRef<HTMLElement>;

  // Final values printed from the start (prerender-safe); the browser
  // animates 0 -> target when the section scrolls into view.
  // 4th item (5.0 on Google from [N] reviews) is not added until the
  // doctor supplies the real review count (owner-inputs item 5).
  circles: CircleItem[] = [
    {
      image: 'assets/images/r-1.png',
      title: 'Years in practice',
      target: 15,
      current: 15
    },
    {
      image: 'assets/images/r-3.png',
      title: 'Joint replacements',
      target: 2000,
      current: 2000
    },
    {
      image: 'assets/images/r-4.png',
      title: 'Arthroscopies',
      target: 800,
      current: 800
    }
  ];

  private started = false;

  private readonly isBrowser: boolean;

  constructor(
    private cdr: ChangeDetectorRef,
    @Inject(DOCUMENT) private document: Document,
    @Inject(PLATFORM_ID) platformId: object
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngAfterViewInit(): void {

    if (!this.isBrowser) {
      return;
    }

    this.checkVisibility();

    const observer = new IntersectionObserver(
      entries => {
        const entry = entries[0];

        if (entry.isIntersecting && !this.started) {
          this.started = true;

          // Start from zero in the browser only; never below 0 / above target.
          this.circles.forEach(c => (c.current = 0));
          this.cdr.markForCheck();

          this.startAllCounters(2500);

          observer.disconnect();
        }
      },
      {
        threshold: 0.4
      }
    );

    observer.observe(this.sectionRef.nativeElement);
  }

  private startAllCounters(durationMs: number): void {
    this.circles.forEach(item => {
      this.animateCount(item, durationMs);
    });
  }

  private animateCount(
    item: CircleItem,
    durationMs: number
  ): void {

    const start = performance.now();
    const from = 0;
    const to = item.target;

    const step = (now: number) => {

      const elapsed = now - start;

      const t = Math.min(
        elapsed / durationMs,
        1
      );

      const eased = 1 - Math.pow(1 - t, 3);

      item.current = Math.min(
        to,
        Math.max(0, Math.floor(from + (to - from) * eased))
      );

      this.cdr.markForCheck();

      if (t < 1) {
        requestAnimationFrame(step);
      } else {
        item.current = to;
        this.cdr.markForCheck();
      }
    };

    requestAnimationFrame(step);
  }

  groupTestimonials(): void {

    const groupSize = 3;

    for (
      let i = 0;
      i < this.testimonials.length;
      i += groupSize
    ) {
      this.groupedTestimonials.push(
        this.testimonials.slice(i, i + groupSize)
      );
    }
  }

  getTabData(key: string): string | undefined {

    return this.tabs?.[this.activeTab]?.[
      key as keyof typeof this.tabs[0]
    ] as string;
  }

  @HostListener('window:scroll', [])
  onScroll(): void {
    this.checkVisibility();
  }

  private checkVisibility(): void {

    if (!this.isBrowser || this.animated) {
      return;
    }

    const element =
      this.document.getElementById('ortho-counters');

    if (!element) {
      return;
    }

    const rect =
      element.getBoundingClientRect();

    if (
      rect.top < window.innerHeight &&
      rect.bottom >= 0
    ) {
      this.animateCounters();
      this.animated = true;
    }
  }

  private animateCounters(): void {

    this.stats.forEach(stat => {

      stat.currentValue = 0;

      const step =
        Math.max(1, Math.ceil(stat.target / 100));

      const interval =
        setInterval(() => {

          if (stat.currentValue < stat.target) {

            // clamp: never below 0, never above target
            stat.currentValue = Math.min(
              stat.target,
              Math.max(0, stat.currentValue + step)
            );

          } else {

            stat.currentValue =
              stat.target;

            clearInterval(interval);
          }

          this.cdr.markForCheck();

        }, 15);

      this.statIntervals.push(interval);
    });
  }


  /*
   * ============================================================
   * CREW MEMBERS
   * ============================================================
   *
   * Image ALT text: honest description of the photo, starting with the
   * doctor's name (no keyword lists such as "Best Knee Surgeon").
   * If you know what each photo shows, make each alt specific, e.g.
   * "Dr. Saket Mundhada in his consulting room".
   *
   * The old 6th slide (qualifications) is removed: the intro paragraph
   * under the H1 now states them.
   *
   * Image TITLE:
   * Dr. Saket Mundhada
   */

  crewMembers: CrewMember[] = [

    {
      name: 'Dr. Saket Mundhada',
      role: 'Transforming Lives with Precision in Hip, Knee, and Shoulder Surgeries',
      img: 'assets/images/dr-3.JPG',
      width: 1600,
      height: 1069,
      alt: 'Dr. Saket Mundhada, orthopedic and joint replacement surgeon in Nagpur',
      title: 'Dr. Saket Mundhada'
    },

    {
      name: 'Dr. Saket Mundhada',
      role: 'Consultant Orthopedic Surgeon – Specializing in Joint Preservation, Sports Injuries & Minimally Invasive Surgery',
      img: 'assets/images/saket.png',
      width: 1449,
      height: 1068,
      alt: 'Dr. Saket Mundhada, orthopedic and joint replacement surgeon in Nagpur',
      title: 'Dr. Saket Mundhada'
    },

    {
      name: 'Dr. Saket Mundhada',
      role: 'Expert in Joint Replacement & Advanced Orthopedic Surgeries',
      img: 'assets/images/saket1.png',
      width: 1600,
      height: 1068,
      alt: 'Dr. Saket Mundhada, orthopedic and joint replacement surgeon in Nagpur',
      title: 'Dr. Saket Mundhada'
    },

    {
      name: 'Dr. Saket Mundhada',
      role: 'Eliminate hip pain and move freely with advanced hip replacement surgery by Dr. Saket Mundhada for a pain-free, active life.',
      img: 'assets/images/dr-2.jpeg',
      width: 722,
      height: 591,
      alt: 'Dr. Saket Mundhada, orthopedic and joint replacement surgeon in Nagpur',
      title: 'Dr. Saket Mundhada'
    },

    {
      name: 'Dr. Saket Mundhada',
      role: 'Specialized care for slipped discs, spinal injuries, and chronic pain by Dr. Saket Mundhada for lasting relief.',
      img: 'assets/images/dr-4.png',
      width: 1195,
      height: 1006,
      alt: 'Dr. Saket Mundhada, orthopedic and joint replacement surgeon in Nagpur',
      title: 'Dr. Saket Mundhada'
    }

  ];

  crewIndex = 0;
  crewAnimating = false;

  crewName = this.crewMembers[0].name;
  crewRole = this.crewMembers[0].role;

  autoScrollInterval: any;

  updateCrewCarousel(newIndex: number): void {

    if (!this.isBrowser || this.crewAnimating) {
      return;
    }

    this.crewAnimating = true;

    this.crewIndex =
      (newIndex + this.crewMembers.length) %
      this.crewMembers.length;

    setTimeout(() => {

      this.crewName =
        this.crewMembers[this.crewIndex].name;

      this.crewRole =
        this.crewMembers[this.crewIndex].role;

    }, 300);

    setTimeout(() => {
      this.crewAnimating = false;
    }, 800);
  }

  prev(): void {
    this.updateCrewCarousel(
      this.crewIndex - 1
    );
  }

  next(): void {
    this.updateCrewCarousel(
      this.crewIndex + 1
    );
  }

  @HostListener('document:keydown', ['$event'])
  handleKeyboard(event: KeyboardEvent): void {

    if (event.key === 'ArrowLeft') {
      this.prev();
    } else if (event.key === 'ArrowRight') {
      this.next();
    }
  }

  touchStartX = 0;

  @HostListener('touchstart', ['$event'])
  onTouchStart(e: TouchEvent): void {

    this.touchStartX =
      e.changedTouches[0].screenX;
  }

  @HostListener('touchend', ['$event'])
  onTouchEnd(e: TouchEvent): void {

    const diff =
      this.touchStartX -
      e.changedTouches[0].screenX;

    if (Math.abs(diff) > 50) {

      if (diff > 0) {
        this.next();
      } else {
        this.prev();
      }
    }
  }

  getCardClass(i: number): string {

    const offset =
      (i - this.crewIndex +
        this.crewMembers.length) %
      this.crewMembers.length;

    if (offset === 0) {
      return 'center';
    } else if (offset === 1) {
      return 'right-1';
    } else if (offset === 2) {
      return 'right-2';
    } else if (
      offset === this.crewMembers.length - 1
    ) {
      return 'left-1';
    } else if (
      offset === this.crewMembers.length - 2
    ) {
      return 'left-2';
    } else {
      return 'hidden';
    }
  }
}