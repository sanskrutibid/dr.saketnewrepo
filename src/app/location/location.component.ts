import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-location',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './location.component.html',
  styleUrl: './location.component.css'
})
export class LocationComponent {
  locationCards = [
    {
      title: 'Knee Replacement Specialist in Nagpur',
      subtitle: 'Dr. Saket Mundhada • Nagpur',
      description: 'Expert consultation & joint replacement guidance for patients experiencing knee pain, stiffness, and mobility issues in Nagpur.',
      image: 'assets/images/knee/img-2.jpg',
      areas: ['Dharampeth', 'Civil Lines', 'Sadar', 'Wardha Road', 'Manish Nagar', 'Pratap Nagar'],
      link: '/knee-replacement-specialist-nagpur'
    }
  ];
}
