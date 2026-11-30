import { Component } from '@angular/core';
import { Reveal } from '../reveal.directive';
import { COMPANY } from '../data';

@Component({
  selector: 'app-cta',
  standalone: true,
  imports: [Reveal],
  template: `
    <section class="cta-band">
      <div class="wrap cta-inner" reveal>
        <div>
          <h2>Ready to source spices from Kerala?</h2>
          <p>Tell us the product, grade and quantity. We'll reply with prices and sample options.</p>
        </div>
        <div class="cta-actions">
          <a class="btn btn-black" href="#contact">Request a quote <span>→</span></a>
          <a class="btn btn-white" [href]="'https://wa.me/' + c.phoneRaw" target="_blank" rel="noopener">WhatsApp us</a>
        </div>
      </div>
    </section>
  `,
})
export class Cta {
  readonly c = COMPANY;
}
