import { Component } from '@angular/core';
import { Reveal } from '../reveal.directive';
import { Photo } from './photo';
import { PHOTOS } from '../data';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [Reveal, Photo],
  template: `
    <section class="section about" id="about">
      <div class="wrap about-grid">
        <div class="about-copy" reveal>
          <span class="eyebrow">About Broton</span>
          <h2>Rooted in the spice hills of <span class="g">Idukki</span>.</h2>
          <p class="lede">
            Broton Exports &amp; Imports Pvt. Ltd. is based in Thodupuzha, the gateway to Idukki, the heart of India's cardamom country.
          </p>
          <p>
            We work hand in hand with local farmers to select premium spices and agro produce. Every lot is cleaned, graded and packed
            to your specification, and our logistics team makes sure it reaches your port on time with the right documents.
          </p>
          <ul class="ticks">
            <li>Direct farmer partnerships</li>
            <li>Hand-picked, graded lots</li>
            <li>Bulk &amp; private-label packing</li>
            <li>Export compliance handled</li>
          </ul>
        </div>
        <div class="about-media" reveal [revealDelay]="150">
          <app-photo class="about-photo" [src]="photos.about" alt="Cardamom plantations in the Idukki hills" tone="#5B8C2A">
            <span class="ph-caption">Cardamom Hills, Idukki</span>
          </app-photo>
          <div class="about-badge">
            <strong>Since 2025</strong>
            <span>Exporting from Thodupuzha, Kerala</span>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class About {
  readonly photos = PHOTOS;
}
