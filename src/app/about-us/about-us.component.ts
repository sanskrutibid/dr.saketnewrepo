import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faCalendarPlus, faEye, faStar } from '@fortawesome/free-solid-svg-icons';

@Component({
  selector: 'app-about-us',
   imports: [CommonModule,FontAwesomeModule],
  templateUrl: './about-us.component.html',
  styleUrl: './about-us.component.css'
})
export class AboutUsComponent {
      faEye = faEye;
      faStar = faStar;
       faCalendarPlus = faCalendarPlus;

}
