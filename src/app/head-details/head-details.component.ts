import { Component } from '@angular/core';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faFacebook, faInstagram, faTwitter, faLinkedin, faYoutube } from '@fortawesome/free-brands-svg-icons';


@Component({
  selector: 'app-head-details',
  imports: [ FontAwesomeModule],
  templateUrl: './head-details.component.html',
  styleUrl: './head-details.component.css'
})
export class HeadDetailsComponent {
   faFacebook = faFacebook;
  faInstagram = faInstagram;
  faTwitter = faTwitter;
  faLinkedin = faLinkedin;
  faYoutube = faYoutube;

}
