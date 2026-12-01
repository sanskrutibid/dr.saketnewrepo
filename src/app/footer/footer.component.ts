import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import {
  faFacebook,
  faInstagram,
  faTwitter,
  faLinkedin,
  faYoutube,
  faGoogle
} from '@fortawesome/free-brands-svg-icons';

@Component({
  selector: 'app-footer',
  imports: [CommonModule, RouterModule, FormsModule, FontAwesomeModule],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.css'
})
export class FooterComponent {
  faFacebook = faFacebook;
  faInstagram = faInstagram;
  faTwitter = faTwitter;
  faLinkedin = faLinkedin;
  faYoutube = faYoutube;
  faGoogle = faGoogle;

  // Google Business Profile (GMB) of SMC Orthopaedic SuperSpeciality Centre
  gmbUrl = 'https://share.google/sYzM2EYU3IbWPWU1R';

  // Used in footer.component.html: &copy; {{ currentYear }} Dr.Saket. All rights reserved
  currentYear: number = new Date().getFullYear();
}