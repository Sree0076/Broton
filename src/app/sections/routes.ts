import { Component } from '@angular/core';
import { Reveal } from '../reveal.directive';
import { RouteMap } from './route-map';
import { ROUTES } from '../data';

@Component({
  selector: 'app-routes',
  standalone: true,
  imports: [Reveal, RouteMap],
  template: `
    <section class="section routes on-dark" id="routes">
      <div class="wrap">
        <div class="sec-head" reveal>
          <div>
            <span class="eyebrow">Global Shipping Routes</span>
            <h2>From Kerala to <span class="g">six regions</span> of the world.</h2>
          </div>
          <p class="sec-note">Our containers leave the Kerala coast and follow the main sea lanes: through the Red Sea and Suez to Europe and the Americas, across the Arabian Sea to the Gulf, and east to Asia and Australia.</p>
        </div>
        <div class="routes-grid">
          <ol class="route-list" reveal>
            @for (r of routes; track r.name; let i = $index) {
              <li><span class="rn">0{{ i + 1 }}</span><strong>{{ r.name }}</strong><span class="via">{{ via[i] }}</span></li>
            }
          </ol>
          <div class="routes-map" reveal [revealDelay]="150">
            <app-route-map [labels]="true" view="40 10 960 405" />
            <div class="map-legend"><span><i class="o"></i>Kerala</span><span><i class="d"></i>Destination</span><span><i class="v"></i>Vessel under way</span></div>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class Routes {
  readonly routes = ROUTES;
  readonly via = ['Arabian Sea · Strait of Hormuz', 'Red Sea · Suez · Mediterranean', 'Suez · Gibraltar · English Channel', 'Suez · Gibraltar · Atlantic', 'Sri Lanka · Strait of Malacca', 'Indian Ocean · Great Australian Bight'];
}
