import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';
import { faPhone } from '@fortawesome/free-solid-svg-icons';

@Component({
  selector: 'app-messager',
imports: [CommonModule,FontAwesomeModule,MatIconModule],
  templateUrl: './messager.component.html',
  styleUrl: './messager.component.css'
})
export class MessagerComponent {
  faWhatsapp = faWhatsapp;
  faPhone = faPhone;
}
