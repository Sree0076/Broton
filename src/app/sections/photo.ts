import { Component, Input } from '@angular/core';

/**
 * Photo slot: shows assets/img/<src> when a file name is given,
 * otherwise an elegant tonal placeholder (no illustration).
 */
@Component({
  selector: 'app-photo',
  standalone: true,
  template: `
    <div class="photo" [style.--tone]="tone">
      @if (src) {
        <img [src]="'assets/img/' + src" [alt]="alt" loading="lazy" decoding="async" />
      } @else {
        <div class="ph" role="img" [attr.aria-label]="alt">
          <ng-content />
        </div>
      }
    </div>
  `,
})
export class Photo {
  @Input() src = '';
  @Input() alt = '';
  @Input() tone = '#2B332D';
}
