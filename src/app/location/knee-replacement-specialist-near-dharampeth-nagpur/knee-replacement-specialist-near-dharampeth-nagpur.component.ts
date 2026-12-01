import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-knee-replacement-specialist-near-dharampeth-nagpur',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './knee-replacement-specialist-near-dharampeth-nagpur.component.html',
  styleUrl: './knee-replacement-specialist-near-dharampeth-nagpur.component.css'
})
export class KneeReplacementSpecialistNearDharampethNagpurComponent {
  activeAreaKey = 'dharampeth';

  areasServed = [
    { name: 'Dharampeth', link: '/knee-replacement-specialist-near-dharampeth-nagpur', key: 'dharampeth' },
    { name: 'Civil Lines', link: '/knee-replacement-specialist-near-civil-lines-nagpur', key: 'civil-lines' },
    { name: 'Sadar', link: '/knee-replacement-specialist-near-sadar-nagpur', key: 'sadar' },
    { name: 'Wardha Road', link: '/knee-replacement-specialist-near-wardha-road-nagpur', key: 'wardha-road' },
    { name: 'Manish Nagar', link: '/knee-replacement-specialist-near-manish-nagar-nagpur', key: 'manish-nagar' },
    { name: 'Pratap Nagar', link: '/knee-replacement-specialist-near-pratap-nagar-nagpur', key: 'pratap-nagar' },
    { name: 'Trimurti Nagar', link: '/knee-replacement-specialist-near-trimurti-nagar-nagpur', key: 'trimurti-nagar' },
    { name: 'Narendra Nagar', link: '/knee-replacement-specialist-near-narendra-nagar-nagpur', key: 'narendra-nagar' },
    { name: 'Somalwada', link: '/knee-replacement-specialist-near-somalwada-nagpur', key: 'somalwada' },
    { name: 'Khamla', link: '/knee-replacement-specialist-near-khamla-nagpur', key: 'khamla' },
    { name: 'Ramdaspeth', link: '/knee-replacement-specialist-near-ramdaspeth-nagpur', key: 'ramdaspeth' },
    { name: 'Bajaj Nagar', link: '/knee-replacement-specialist-near-bajaj-nagar-nagpur', key: 'bajaj-nagar' },
    { name: 'Laxmi Nagar', link: '/knee-replacement-specialist-near-laxmi-nagar-nagpur', key: 'laxmi-nagar' },
    { name: 'Sitabuldi', link: '/knee-replacement-specialist-near-sitabuldi-nagpur', key: 'sitabuldi' }
  ];

  faqs = [
    {
      question: '1. Is knee replacement surgery painful?',
      answer: 'Some discomfort is expected after surgery, but pain management is an important part of the recovery process. Your medical team will recommend appropriate pain-control measures based on your individual condition.',
      isOpen: false
    },
    {
      question: '2. How do I know if I need a knee replacement?',
      answer: 'Persistent pain, significant stiffness, difficulty walking, and reduced ability to perform daily activities despite appropriate non-surgical treatment may indicate that knee replacement should be discussed with an orthopaedic specialist.',
      isOpen: false
    },
    {
      question: '3. Can both knees be replaced?',
      answer: "In selected patients, both knees may require replacement. Whether procedures are performed together or separately depends on the patient's health, knee condition, and surgical assessment.",
      isOpen: false
    },
    {
      question: '4. How soon can I walk after knee replacement?',
      answer: "Many patients are encouraged to begin walking with appropriate assistance relatively soon after surgery. The exact timing depends on the individual's condition and the surgeon's rehabilitation protocol.",
      isOpen: false
    },
    {
      question: '5. Is physiotherapy necessary after knee replacement?',
      answer: 'Rehabilitation and physiotherapy are generally an important part of recovery. Exercises can help improve knee movement, strength, balance, and functional ability.',
      isOpen: false
    },
    {
      question: '6. What activities can I do after knee replacement?',
      answer: 'Most patients can gradually return to many normal daily activities after recovery. High-impact activities may not be recommended for everyone. Your surgeon can advise you about activities appropriate for your specific condition.',
      isOpen: false
    }
  ];

  toggleFaq(index: number): void {
    this.faqs[index].isOpen = !this.faqs[index].isOpen;
  }
}
