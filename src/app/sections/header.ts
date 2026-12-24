import { Component, HostListener, signal } from '@angular/core';

@Component({
  selector: 'app-header',
  standalone: true,
  template: `
    <header [class.solid]="scrolled() || open()">
      <div class="wrap nav">
        <a href="#top" class="brand" (click)="open.set(false)" aria-label="Broton home"><img src="assets/logo.png" alt="Broton Kerala Spices" width="113" height="50" /></a>
        <nav>
          <ul>
            @for (l of links; track l.href) {
              <li><a [href]="l.href" (click)="open.set(false)">{{ l.label }}</a></li>
            }
          </ul>
        </nav>
        <a href="#contact" class="btn btn-gold nav-cta">Get a quote</a>
        <button class="menu-btn" aria-label="Toggle menu" [attr.aria-expanded]="open()" (click)="open.set(!open())">
          <span></span><span></span><span></span>
        </button>
      </div>
    </header>
  `,
})
export class Header {
  readonly scrolled = signal(false);
  readonly open = signal(false);
  readonly links = [
    { href: '#about', label: 'About' },
    { href: '#collection', label: 'Products' },
    { href: '#routes', label: 'Global Routes' },
    { href: '#process', label: 'Process' },
    { href: '#contact', label: 'Contact' },
  ];
  @HostListener('window:scroll')
  onScroll() {
    // stay see-through for the whole film, turn solid once the enquiry form scrolls under it
    const form = document.querySelector('#contact form');
    this.scrolled.set(!!form && form.getBoundingClientRect().top < 80);
  }
}
