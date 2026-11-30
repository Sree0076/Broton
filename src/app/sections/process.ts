import { Component } from '@angular/core';
import { Reveal } from '../reveal.directive';
import { STEPS } from '../data';
import { ICONS } from './icons';

@Component({
  selector: 'app-process',
  standalone: true,
  imports: [Reveal],
  template: `
    <section class="section process" id="process">
      <div class="wrap">
        <div class="sec-head center" reveal>
          <div>
            <span class="eyebrow">How It Works</span>
            <h2>From the farm gate <span class="g">to your port.</span></h2>
          </div>
        </div>
        <ol class="flow" reveal>
          @for (s of steps; track s.title; let i = $index) {
            <li [style.--i]="i">
              <div class="flow-ic"><svg viewBox="0 0 24 24"><path [attr.d]="icon(s.icon)" /></svg><span>{{ i + 1 }}</span></div>
              <h3>{{ s.title }}</h3>
              <p>{{ s.text }}</p>
            </li>
          }
        </ol>
      </div>
    </section>
  `,
})
export class Process {
  readonly steps = STEPS;
  icon(k: string) { return ICONS[k]; }
}
