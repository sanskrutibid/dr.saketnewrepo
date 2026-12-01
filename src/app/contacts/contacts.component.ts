import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';

@Component({
  selector: 'app-contacts',
  imports: [FormsModule,CommonModule],
  templateUrl: './contacts.component.html',
  styleUrl: './contacts.component.css'
})
export class ContactsComponent {

   name = '';
  email = '';
  phone = '';
  message = '';

 sendWhatsAppMessage(form: NgForm): void {
  if (form.invalid) {
    alert('Please fill in all required fields correctly before submitting.');
    return;
  }

  const number = '918518881929';
  const message = `
Hello Dr. Saket Mundhada,

*Name:* ${this.name}
*Email:* ${this.email}
*Phone:* ${this.phone}
*Message:* ${this.message}

Please get back to me at your earliest convenience.
  `;

  const url = `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
  window.open(url, '_blank');

  alert('Thank you for contacting us. Our team will get in touch with you as soon as possible.');
  form.resetForm();
}

}
