import { Component, OnInit } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';

@Component({
  selector: 'app-faq',
  standalone: true,
  imports: [],
  templateUrl: './faq.component.html',
  styleUrls: ['./faq.component.css'],
})
export class FaqComponent implements OnInit {
  constructor(private title: Title, private meta: Meta) {}

  ngOnInit(): void {
    this.title.setTitle(
      'Questions | Dr. Saket Mundhada - Orthopedic Surgeon in Nagpur'
    );
    this.meta.updateTag({
      name: 'description',
      content:
        'Answers to common questions on joint pain, knee and hip replacement, ACL and meniscus tears, hip AVN, frozen shoulder, bowed legs and sports injuries by Dr. Saket Mundhada, Nagpur.',
    });
  }
}