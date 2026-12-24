import { Component } from '@angular/core';
import { Reveal } from '../reveal.directive';
import { COMPANY } from '../data';

@Component({
  selector: 'app-cta',
  standalone: true,
  imports: [Reveal],
  template: `
    <section class="cta-band">
      <video [muted]="true" autoplay loop playsinline preload="none" poster="assets/video/port-poster.jpg" aria-hidden="true">
        <source src="assets/video/port-1600.mp4" type="video/mp4" media="(min-width: 701px)" />
        <source src="assets/video/port-960.mp4" type="video/mp4" />
      </video>
      <div class="wrap cta-inner" reveal>
        <div>
          <h2>Ready to source spices from Kerala?</h2>
          <p>Tell us the product, grade and quantity. We'll reply with prices and sample options.</p>
        </div>
        <div class="cta-actions">
          <a class="btn btn-gold" href="#contact">Get a quote</a>
          <a class="btn btn-white" [href]="'https://wa.me/' + c.phoneRaw" target="_blank" rel="noopener">WhatsApp us</a>
        </div>
      </div>
    </section>
  `,
})
export class Cta {
  readonly c = COMPANY;
}
