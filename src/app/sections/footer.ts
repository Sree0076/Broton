import { Component } from '@angular/core';
import { COMPANY } from '../data';
import { PHOTO_CREDITS } from '../credits';

@Component({
  selector: 'app-footer',
  standalone: true,
  template: `
    <footer>
      <div class="wrap">
        <div class="foot-top">
          <img src="assets/logo.png" alt="Broton Kerala Spices" width="136" height="60" />
          <p class="foot-tag">Kerala spices, <em>shipped worldwide.</em></p>
        </div>
        <div class="foot-grid">
          <div><h4>Company</h4><ul><li><a href="#about">About</a></li><li><a href="#process">Process</a></li><li><a href="#logistics">Logistics</a></li><li><a href="#why">Why Broton</a></li></ul></div>
          <div><h4>Collection</h4><ul><li><a href="#collection">Green Cardamom</a></li><li><a href="#collection">Black Pepper</a></li><li><a href="#collection">Turmeric</a></li><li><a href="#collection">Clove &amp; Cinnamon</a></li></ul></div>
          <div><h4>Office</h4><ul><li>{{ c.name }}</li><li>{{ c.address }}</li></ul></div>
          <div><h4>Contact</h4><ul><li><a [href]="'tel:+' + c.phoneRaw">{{ c.phone }}</a></li><li><a [href]="'mailto:' + c.email">{{ c.email }}</a></li><li><a [href]="'https://wa.me/' + c.phoneRaw" target="_blank" rel="noopener">WhatsApp</a></li></ul></div>
        </div>
        <details class="credits">
          <summary>Photo credits</summary>
          <ul>
            @for (c of credits; track c.file) {
              <li><a [href]="c.source" target="_blank" rel="noopener">{{ c.title }}</a> by {{ c.author || 'Unknown' }} · {{ c.license }}</li>
            }
          </ul>
          <p>Images from Wikimedia Commons. Hero video from Pexels (Pexels License).</p>
        </details>
        <div class="foot-bottom"><span>© {{ year }} {{ c.name }}</span><span>Thodupuzha · Idukki · Kerala · India</span></div>
      </div>
    </footer>
    <a class="wa" [href]="'https://wa.me/' + c.phoneRaw" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">
      <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 00-8.6 15.1L2 22l5-1.3A10 10 0 1012 2zm5.3 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.3 0 .5l-.4.6-.3.4c-.1.1-.3.3-.1.6.2.3.7 1.2 1.6 2 1.1 1 2 1.3 2.3 1.4.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.7-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.3z"/></svg>
    </a>
    `,
})
export class Footer {
  readonly c = COMPANY;
  readonly credits = PHOTO_CREDITS;
  readonly year = new Date().getFullYear();
}
