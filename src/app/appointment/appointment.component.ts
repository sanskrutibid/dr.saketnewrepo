import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';

@Component({
  selector: 'app-appointment',
  imports: [CommonModule,FormsModule],
  templateUrl: './appointment.component.html',
  styleUrl: './appointment.component.css'
})
export class AppointmentComponent {

   formData = {
    fullName: '',
    email: '',
    phone: '',
    date: '',
    department: '',
    message: ''
  };

sendWhatsApp(form: NgForm): void {
  if (form.invalid) {
    alert('Please fill in all required fields correctly.');
    return;
  }

  const { fullName, email, phone, date, department, message } = this.formData;

  // Get current appointment number from localStorage
  let currentNumber = Number(localStorage.getItem('appointmentCounter')) || 1;
  const appointmentNo = '#APT' + currentNumber.toString().padStart(3, '0');

  // Prepare WhatsApp message
  const rawMessage = `*Appointment Request*\n\n` +
    `*Appointment No:* ${appointmentNo}\n` +
    `*Name:* ${fullName}\n` +
    `*Email:* ${email}\n` +
    `*Phone:* ${phone}\n` +
    `*Date:* ${date}\n` +
    `*Department:* ${department}\n` +
    (message ? `*Message:* ${message}\n\n` : '') +
    `Please get back to me at your earliest convenience.`;

  const encodedMessage = encodeURIComponent(rawMessage);
  const whatsappURL = `https://wa.me/918518881929?text=${encodedMessage}`;

  // Open WhatsApp link
  window.open(whatsappURL, '_blank');

  // Alert the user with their appointment number
  alert(`Thank you! Your appointment (${appointmentNo}) has been sent.`);

  // Increment and store new appointment number
  localStorage.setItem('appointmentCounter', (currentNumber + 1).toString());

  // Reset form
  form.resetForm();
}



}
