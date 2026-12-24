import { Component, HostListener, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { COMPANY, PRODUCTS } from '../data';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [FormsModule],
  template: `
    <section class="contact" id="contact">
      <form #f="ngForm" (ngSubmit)="send('whatsapp')" novalidate>
        <h2 class="full">What do you need shipped?</h2>
        <fieldset class="full product-chips">
          <legend>Product</legend>
          @for (p of products; track p) {
            <label [class.active]="m.product === p"><input type="radio" name="product" [value]="p" [(ngModel)]="m.product" />{{ p }}</label>
          }
        </fieldset>
        <div class="field"><label for="n">Name *</label><input id="n" name="name" [(ngModel)]="m.name" required autocomplete="name" /></div>
        <div class="field"><label for="e">Email *</label><input id="e" name="email" type="email" [(ngModel)]="m.email" required email autocomplete="email" /></div>
        <div class="field"><label for="co">Company</label><input id="co" name="company" [(ngModel)]="m.company" autocomplete="organization" /></div>
        <div class="field"><label for="cty">Destination country</label><input id="cty" name="country" [(ngModel)]="m.country" autocomplete="country-name" /></div>
        <div class="field full"><label for="q">Quantity</label><input id="q" name="qty" [(ngModel)]="m.qty" placeholder="1 MT, 20' FCL" /></div>
        <div class="field full"><label for="msg">Anything else?</label><textarea id="msg" name="msg" [(ngModel)]="m.msg" placeholder="Grade, packing, target price" rows="2"></textarea></div>
        <button class="btn btn-gold full" type="submit" [disabled]="f.invalid">Send via WhatsApp</button>
        <button class="btn btn-quiet full" type="button" [disabled]="f.invalid" (click)="send('email')">Send via email</button>
        <p class="full form-note">Name and email are required. Your message opens in WhatsApp or your email app, ready to send.</p>
      </form>
      <address>
        <a [href]="'tel:+' + c.phoneRaw">{{ c.phone }}</a>
        <a [href]="'mailto:' + c.email">{{ c.email }}</a>
        <a [href]="mapUrl" target="_blank" rel="noopener">{{ c.address }}</a>
      </address>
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
