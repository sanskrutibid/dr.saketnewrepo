import { Component, OnInit } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { DC_CONFIG, DC_IMG } from './digital-card.data';

interface Service { key: string; name: string; type: string; desc: string; }
interface Seg { left: number; width: number; label: string; }

@Component({
  selector: 'app-digital-card',
  standalone: true,
  imports: [NgFor, NgIf],
  templateUrl: './digital-card.component.html',
  styleUrls: ['./digital-card.component.css']
})
export class DigitalCardComponent implements OnInit {
  // data
  img = DC_IMG;
  gallery = DC_CONFIG.gallery;
  photoUrl = '';

  services: Service[] = [
    { name: 'Knee', type: 'Surgery', desc: 'Total and partial knee replacement', key: 'knee' },
    { name: 'Shoulder', type: 'Surgery', desc: 'Replacement and frozen shoulder', key: 'shoulder' },
    { name: 'Hip', type: 'Surgery', desc: 'Total hip replacement and AVN care', key: 'hip' },
    { name: 'Robotic', type: 'Surgery', desc: 'Precise robotic joint replacement', key: 'robotic' },
    { name: 'Regenerative', type: 'Medicine', desc: 'PRP therapy and non-surgical joint care', key: 'regen' },
    { name: 'Other', type: 'Services', desc: 'Fracture, ACL, sports injury and joint pain care', key: 'other' }
  ];
  cur = 0;
  get svc(): Service { return this.services[this.cur]; }

  // live status
  open = false;
  stT = 'Checking';
  stS = '';
  segs: Seg[] = [];
  nowPos: number | null = null;

  // form + misc
  err = '';
  shareLabel = 'Share card';

  waHello = this.waLink('Hello Dr. Saket, I would like to book a consultation.');

  private vcf = ['BEGIN:VCARD', 'VERSION:3.0', 'N:Mundhada;Saket;;Dr.;', 'FN:Dr. Saket Mundhada',
    'TITLE:Orthopaedic and Joint Replacement Surgeon', 'ORG:SMC Orthopaedic SuperSpeciality Centre',
    'TEL;TYPE=CELL,VOICE:' + DC_CONFIG.phone, 'EMAIL;TYPE=INTERNET:dr.saketmundhada38@gmail.com',
    'ADR;TYPE=WORK:;;Ganeshpeth;Nagpur;Maharashtra;;India', 'URL:https://drsaketmundhada.com', 'END:VCARD'].join('\r\n');

  ngOnInit(): void {
    let saved = '';
    try { saved = localStorage.getItem('sm-photo') || ''; } catch (e) {}
    this.photoUrl = DC_CONFIG.photo || saved;
    this.updateStatus();
  }

  waLink(t: string): string {
    return 'https://wa.me/' + DC_CONFIG.whatsapp + '?text=' + encodeURIComponent(t);
  }

  goBook(e: Event): void {
    e.preventDefault();
    document.getElementById('book')?.scrollIntoView({ behavior: 'smooth' });
  }

  // photo upload
  onPhoto(ev: Event): void {
    const f = (ev.target as HTMLInputElement).files?.[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      const im = new Image();
      im.onload = () => {
        const c = document.createElement('canvas');
        c.width = c.height = 360;
        const x = c.getContext('2d')!;
        const s = Math.min(im.width, im.height);
        x.drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, 0, 0, 360, 360);
        const u = c.toDataURL('image/jpeg', 0.85);
        this.photoUrl = u;
        try { localStorage.setItem('sm-photo', u); } catch (e) {}
      };
      im.src = r.result as string;
    };
    r.readAsDataURL(f);
  }

  // live clinic status (Mon-Sat)
  private updateStatus(): void {
    const S = [{ n: 'NSH Hospital', s: 11, e: 16 }, { n: 'SMC Centre, Ganeshpeth', s: 17, e: 20.5 }];
    const A = 9, B = 21;
    const fmt = (h: number) => {
      const m = Math.round((h % 1) * 60);
      let H = Math.floor(h);
      const p = H >= 12 ? 'PM' : 'AM';
      H = H % 12 || 12;
      return H + (m ? ':' + ('0' + m).slice(-2) : ':00') + ' ' + p;
    };
    const d = new Date(), day = d.getDay(), h = d.getHours() + d.getMinutes() / 60;
    let t = '', sub = '', isOpen = false;

    this.segs = S.map(x => ({ left: (x.s - A) / (B - A) * 100, width: (x.e - x.s) / (B - A) * 100, label: x.n.split(' ')[0] }));
    this.nowPos = (day !== 0 && h >= A && h <= B) ? (h - A) / (B - A) * 100 : null;

    if (day !== 0) {
      for (const x of S) {
        if (h >= x.s && h < x.e) { isOpen = true; t = 'Open now'; sub = x.n + ', until ' + fmt(x.e); break; }
      }
      if (!isOpen) {
        for (const x of S) {
          if (h < x.s) { t = 'Closed right now'; sub = 'Next: ' + x.n + ' at ' + fmt(x.s); break; }
        }
      }
    }
    if (!t) {
      t = 'Closed right now';
      sub = 'Next: ' + S[0].n + ' on ' + (day === 6 || day === 0 ? 'Monday' : 'tomorrow') + ' at ' + fmt(S[0].s);
    }
    this.stT = t; this.stS = sub; this.open = isOpen;
  }

  showSvc(n: number): void { this.cur = n; }

  // booking form -> WhatsApp
  submitForm(e: Event, name: string, phone: string, date: string, clinic: string): void {
    e.preventDefault();
    const n = name.trim();
    const p = phone.replace(/[\s-]/g, '').replace(/^(\+91|91|0)/, '');
    if (n.length < 2) { this.err = 'Enter your name.'; return; }
    if (!/^[6-9]\d{9}$/.test(p)) { this.err = 'Enter a valid 10-digit mobile number.'; return; }
    this.err = '';
    let m = 'Hello Dr. Saket, I would like to book an appointment.\nName: ' + n + '\nPhone: ' + p;
    if (date) m += '\nDate: ' + date;
    if (clinic) m += '\nClinic: ' + clinic;
    window.open(this.waLink(m), '_blank', 'noopener');
  }

  saveContact(): void {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([this.vcf], { type: 'text/vcard' }));
    a.download = 'Dr-Saket-Mundhada.vcf';
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  shareCard(): void {
    const d = { title: 'Dr. Saket Mundhada', text: 'Digital card of Dr. Saket Mundhada, orthopaedic surgeon in Nagpur', url: location.href };
    if (navigator.share) { navigator.share(d).catch(() => {}); }
    else if (navigator.clipboard) { navigator.clipboard.writeText(location.href); this.shareLabel = 'Copied'; }
  }
}