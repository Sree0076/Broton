import { Component } from '@angular/core';
import { CountUp } from '../count-up.directive';
import { Reveal } from '../reveal.directive';

@Component({
  selector: 'app-stats',
  standalone: true,
  imports: [CountUp, Reveal],
  template: `
    <section class="stats-band" id="stats">
      <div class="wrap stats-grid" reveal>
        <div><strong [countUp]="11"></strong><span>Spices &amp; agro products</span></div>
        <div><strong [countUp]="100" suffix="%"></strong><span>Sourced direct from farmers</span></div>
        <div><strong [countUp]="6"></strong><span>Export regions served</span></div>
        <div><strong [countUp]="70" suffix="%"></strong><span>of India's cardamom grows in Kerala</span></div>
      </div>
    </section>
  `,
})
export class Stats {}
