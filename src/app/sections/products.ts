import { Component, computed, signal } from '@angular/core';
import { Reveal } from '../reveal.directive';
import { Photo } from './photo';
import { Category, PRODUCTS, Product } from '../data';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [Reveal, Photo],
  template: `
    <section class="section collection" id="collection">
      <div class="wrap">
        <div class="sec-head" reveal>
          <div>
            <span class="eyebrow">Our Products</span>
            <h2>Spices &amp; produce, <span class="g">graded for export.</span></h2>
          </div>
          <div class="tabs" role="tablist">
            @for (f of filters; track f) {
              <button role="tab" [attr.aria-selected]="filter() === f" [class.active]="filter() === f" (click)="filter.set(f)">
                {{ f }} <small>{{ count(f) }}</small>
              </button>
            }
          </div>
        </div>

        <div class="featured-row" [class.two]="featured().length === 2">
          @for (f of featured(); track f.name) {
            <article class="featured fade-in">
              <app-photo class="featured-photo" [src]="f.photo" [alt]="f.name" [tone]="f.tone">
                <span class="ph-no">Featured</span>
                <span class="ph-latin">{{ f.botanical }}</span>
              </app-photo>
              <div class="featured-body">
                <span class="tag">{{ f.category }} · Featured</span>
                <h3>{{ f.name }}</h3>
                <p class="latin">{{ f.botanical }}</p>
                <p>{{ f.desc }}</p>
                <dl>
                  <div><dt>Origin</dt><dd>Kerala, India</dd></div>
                  <div><dt>Forms</dt><dd>{{ f.forms.join(' · ') }}</dd></div>
                  <div><dt>Packing</dt><dd>Bulk or private label</dd></div>
                </dl>
                <a href="#contact" class="btn btn-green" (click)="pick(f.name)">Enquire about {{ f.name }} <span>→</span></a>
              </div>
            </article>
          }
        </div>

        <div class="prod-grid">
          @for (p of rest(); track p.name; let i = $index) {
            <article class="prod fade-in" [style.animation-delay.ms]="i * 50">
              <app-photo [src]="p.photo" [alt]="p.name" [tone]="p.tone">
                <span class="ph-no">{{ p.category }}</span>
                <span class="ph-latin">{{ p.botanical }}</span>
              </app-photo>
              <div class="prod-body">
                <h3>{{ p.name }}</h3>
                <p>{{ p.desc }}</p>
                <ul class="chips">@for (x of p.forms; track x) { <li>{{ x }}</li> }</ul>
                <a href="#contact" class="prod-link" (click)="pick(p.name)">Enquire <span>→</span></a>
              </div>
            </article>
          }
        </div>
      </div>
    </section>
  `,
})
export class Products {
  readonly filters: ('All' | Category)[] = ['All', 'Spices', 'Agro Produce'];
  readonly filter = signal<'All' | Category>('All');
  private readonly list = computed(() => (this.filter() === 'All' ? PRODUCTS : PRODUCTS.filter(p => p.category === this.filter())));
  /** feature 1 or 2 products so the grid below always fills complete rows of three */
  private readonly nFeatured = computed(() => ((this.list().length - 1) % 3) + 1);
  readonly featured = computed<Product[]>(() => this.list().slice(0, this.nFeatured()));
  readonly rest = computed(() => this.list().slice(this.nFeatured()));
  count(f: 'All' | Category) { return f === 'All' ? PRODUCTS.length : PRODUCTS.filter(p => p.category === f).length; }
  pick(name: string) { window.dispatchEvent(new CustomEvent('brotonproduct', { detail: name })); }
}
