import { Component } from '@angular/core';
import { Reveal } from '../reveal.directive';
import { WHY } from '../data';
import { ICONS } from './icons';

@Component({
  selector: 'app-why',
  standalone: true,
  imports: [Reveal],
  template: `
    <section class="section why on-dark" id="why">
      <div class="wrap">
        <div class="sec-head" reveal>
          <div>
            <span class="eyebrow">Why Broton</span>
            <h2>A partner built on <span class="g">trust and reliability.</span></h2>
          </div>
          <p class="sec-note">We make importing from India simple and predictable, from the first sample to the moment your container is unloaded.</p>
        </div>
        <div class="why-grid">
          @for (w of items; track w.title; let i = $index) {
            <div class="why-card" reveal [revealDelay]="(i % 3) * 90">
              <div class="why-ic"><svg viewBox="0 0 24 24"><path [attr.d]="icon(w.icon)" /></svg></div>
              <h3>{{ w.title }}</h3>
              <p>{{ w.text }}</p>
            </div>
          }
        </div>
      </div>
    </section>
  `,
})
export class Why {
  readonly items = WHY;
  icon(k: string) { return ICONS[k === 'search' ? 'seal' : k]; }
}
