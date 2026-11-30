import { Component, HostListener, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Reveal } from '../reveal.directive';
import { COMPANY, PRODUCTS } from '../data';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [FormsModule, Reveal],
  template: `
    <section class="section contact" id="contact">
      <div class="wrap contact-grid" reveal>
        <div class="contact-info">
          <p class="eyebrow">Enquiries</p>
          <h2>Let's discuss your <span class="g">requirements.</span></h2>
          <p class="lede">Share the product, grade, quantity and destination. We'll reply with pricing, specifications and sample options.</p>
          <dl>
            <div><dt>Office</dt><dd><a [href]="mapUrl" target="_blank" rel="noopener">{{ c.address }}</a></dd></div>
            <div><dt>Phone / WhatsApp</dt><dd><a [href]="'tel:+' + c.phoneRaw">{{ c.phone }}</a></dd></div>
            <div><dt>Email</dt><dd><a [href]="'mailto:' + c.email">{{ c.email }}</a></dd></div>
          </dl>
        </div>
        <form #f="ngForm" (ngSubmit)="send('whatsapp')" novalidate>
          <div class="field"><input id="n" name="name" [(ngModel)]="m.name" required placeholder=" " /><label for="n">Full name *</label></div>
          <div class="field"><input id="co" name="company" [(ngModel)]="m.company" placeholder=" " /><label for="co">Company</label></div>
          <div class="field"><input id="e" name="email" type="email" [(ngModel)]="m.email" required email placeholder=" " /><label for="e">Email *</label></div>
          <div class="field"><input id="cty" name="country" [(ngModel)]="m.country" placeholder=" " /><label for="cty">Destination country</label></div>
          <div class="field">
            <select id="p" name="product" [(ngModel)]="m.product">
              @for (p of products; track p) { <option [value]="p">{{ p }}</option> }
            </select>
            <label for="p" class="fixed">Product</label>
          </div>
          <div class="field"><input id="q" name="qty" [(ngModel)]="m.qty" placeholder=" " /><label for="q">Quantity (e.g. 1 MT, 20' FCL)</label></div>
          <div class="field full"><textarea id="msg" name="msg" [(ngModel)]="m.msg" placeholder=" " rows="3"></textarea><label for="msg">Message: grade, packing, target price</label></div>
          <div class="full btn-row">
            <button class="btn btn-ink" type="submit" [disabled]="f.invalid">Send via WhatsApp</button>
            <button class="btn btn-outline-dark" type="button" [disabled]="f.invalid" (click)="send('email')">Send via email</button>
          </div>
          <p class="full form-note">Fields marked * are required. Your message opens in WhatsApp or your email app, ready to send.</p>
        </form>
      </div>
    </section>
    `,
})
export class Contact {
  readonly c = COMPANY;
  readonly products = [...PRODUCTS.map(p => p.name), 'Multiple / Other'];
  readonly mapUrl = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(COMPANY.address);
  m = { name: '', company: '', email: '', country: '', product: PRODUCTS[0].name, qty: '', msg: '' };
  readonly sent = signal(false);

  @HostListener('window:brotonproduct', ['$event'])
  onPick(e: Event) { this.m.product = (e as CustomEvent<string>).detail; }

  private body() {
    const m = this.m;
    return [
      `Hello Broton, I'd like a quote.`,
      `Name: ${m.name}`, m.company && `Company: ${m.company}`, `Email: ${m.email}`,
      m.country && `Country: ${m.country}`, `Product: ${m.product}`, m.qty && `Quantity: ${m.qty}`,
      m.msg && `Message: ${m.msg}`,
    ].filter(Boolean).join('\n');
  }

  send(via: 'whatsapp' | 'email') {
    if (!this.m.name || !this.m.email) return;
    const url = via === 'whatsapp'
      ? `https://wa.me/${this.c.phoneRaw}?text=${encodeURIComponent(this.body())}`
      : `mailto:${this.c.email}?subject=${encodeURIComponent('Export enquiry: ' + this.m.product)}&body=${encodeURIComponent(this.body())}`;
    window.open(url, '_blank');
  }
}
