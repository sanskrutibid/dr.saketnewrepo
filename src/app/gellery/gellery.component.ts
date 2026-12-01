import { Component } from '@angular/core';
import { SafeUrlPipe } from '../safe-url.pipe';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-gellery',
  imports: [SafeUrlPipe, CommonModule],
  templateUrl: './gellery.component.html',
  styleUrl: './gellery.component.css'
})
export class GelleryComponent {

  post = [
    {
      type: 'image',
      url: 'assets/images/knee/post-1.jpeg',
      alt: 'Best Knee Surgeon ',
      title: 'Dr. Saket Mundhada'
    },
    {
      type: 'image',
      url: 'assets/images/knee/post-2.jpeg',
      alt: 'Best Shoulder Surgeon ',
      title: 'Dr. Saket Mundhada'
    },
    {
      type: 'image',
      url: 'assets/images/knee/post-3.jpg',
      alt: 'Best Joint Replacement Surgeon',
      title: 'Dr. Saket Mundhada'
    }
  ];

  gallery = [
    {
      type: 'image',
      url: 'assets/images/knee/m-4.jpeg',
      alt: 'Best Knee Surgeon ',
      title: 'Dr. Saket Mundhada'
    },
    {
      type: 'image',
      url: 'assets/images/knee/m-5.jpeg',
      alt: 'Best Shoulder Surgeon ',
      title: 'Dr. Saket Mundhada'
    },
    {
      type: 'image',
      url: 'assets/images/knee/m-6.jpeg',
      alt: 'Best Joint Replacement Surgeon',
      title: 'Dr. Saket Mundhada'
    },
    {
      type: 'image',
      url: 'assets/images/knee/m-7.jpeg',
      alt: 'Best Knee Surgeon ',
      title: 'Dr. Saket Mundhada'
    },
    {
      type: 'image',
      url: 'assets/images/knee/m-8.jpeg',
      alt: 'Best Shoulder Surgeon ',
      title: 'Dr. Saket Mundhada'
    },
    {
      type: 'image',
      url: 'assets/images/knee/m-10.jpeg',
      alt: 'Best Joint Replacement Surgeon ',
      title: 'Dr. Saket Mundhada'
    },
    {
      type: 'image',
      url: 'assets/images/knee/m-2.jpeg',
      alt: 'Best Knee Surgeon ',
      title: 'Dr. Saket Mundhada'
    },
    {
      type: 'image',
      url: 'assets/images/knee/m-3.jpeg',
      alt: 'Best Shoulder Surgeon ',
      title: 'Dr. Saket Mundhada'
    },
    {
      type: 'image',
      url: 'assets/images/knee/image-1.JPG',
      alt: 'Best Joint Replacement Surgeon ',
      title: 'Dr. Saket Mundhada'
    },
    {
      type: 'image',
      url: 'assets/images/knee/image-2.JPG',
      alt: 'Best Knee Surgeon ',
      title: 'Dr. Saket Mundhada'
    },
    {
      type: 'image',
      url: 'assets/images/knee/image-3.JPG',
      alt: 'Best Shoulder Surgeon ',
      title: 'Dr. Saket Mundhada'
    },
    {
      type: 'image',
      url: 'assets/images/knee/image-4.JPG',
      alt: 'Best Joint Replacement Surgeon ',
      title: 'Dr. Saket Mundhada'
    },
    {
      type: 'image',
      url: 'assets/images/knee/image-5.JPG',
      alt: 'Best Knee Surgeon ',
      title: 'Dr. Saket Mundhada'
    },
    {
      type: 'image',
      url: 'assets/images/knee/image-6.JPG',
      alt: 'Best Shoulder Surgeon ',
      title: 'Dr. Saket Mundhada'
    },
    {
      type: 'image',
      url: 'assets/images/knee/image-7.JPG',
      alt: 'Best Joint Replacement Surgeon ',
      title: 'Dr. Saket Mundhada'
    },
    {
      type: 'image',
      url: 'assets/images/knee/image-9.JPG',
      alt: 'Best Knee Surgeon ',
      title: 'Dr. Saket Mundhada'
    },
    {
      type: 'image',
      url: 'assets/images/knee/image-11.jpg',
      alt: 'Best Shoulder Surgeon ',
      title: 'Dr. Saket Mundhada'
    },
    {
      type: 'image',
      url: 'assets/images/knee/image-12.jpg',
      alt: 'Best Joint Replacement Surgeon ',
      title: 'Dr. Saket Mundhada'
    },
    {
      type: 'image',
      url: 'assets/images/knee/image-13.jpg',
      alt: 'Best Knee Surgeon ',
      title: 'Dr. Saket Mundhada'
    },
    {
      type: 'image',
      url: 'assets/images/knee/image-14.jpg',
      alt: 'Best Shoulder Surgeon ',
      title: 'Dr. Saket Mundhada'
    },
    {
      type: 'image',
      url: 'assets/images/knee/image-15.jpg',
      alt: 'Best Joint Replacement Surgeon ',
      title: 'Dr. Saket Mundhada'
    },
    {
      type: 'image',
      url: 'assets/images/knee/image-16.jpg',
      alt: 'Best Knee Surgeon ',
      title: 'Dr. Saket Mundhada'
    },
    {
      type: 'image',
      url: 'assets/images/knee/image-17.jpg',
      alt: 'Best Shoulder Surgeon ',
      title: 'Dr. Saket Mundhada'
    },
    {
      type: 'image',
      url: 'assets/images/knee/saket-m-10.jpeg',
      alt: 'Best Joint Replacement Surgeon ',
      title: 'Dr. Saket Mundhada'
    }
  ];

  vedio = [

    // { type: 'video', url: 'assets/images/knee/vedio.MP4' },

    // { type: 'video', url: 'assets/images/knee/vedio-3.mp4' },

    // { type: 'video', url: 'assets/images/knee/vedio-1.mp4' },

    // { type: 'video', url: 'assets/images/knee/vedio-2.mp4' },

    // { type: 'video', url: 'assets/images/knee/vedio-4.mp4' },

    // { type: 'video', url: 'assets/images/knee/vedio-6.mp4' },

    {
      type: 'video',
      url: '/assets/images/knee/vedio-5.mp4'
    },

    // { type: 'video', url: 'assets/images/knee/video-7.mp4' }

  ];

}