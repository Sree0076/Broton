import { AfterViewInit, Component, ElementRef, ViewChild } from '@angular/core';

@Component({
  selector: 'app-hero',
  standalone: true,
  template: `
    <section class="hero" id="top">
      <video #vid class="hero-video" autoplay muted loop playsinline preload="auto" poster="assets/video/port-poster.jpg"
             aria-label="Aerial footage of a container port with gantry cranes loading cargo ships">
        <source src="assets/video/port-1600.mp4" type="video/mp4" media="(min-width: 701px)" />
        <source src="assets/video/port-960.mp4" type="video/mp4" />
      </video>
      <div class="hero-overlay"></div>

      <div class="wrap hero-content">
        <span class="pill rise" style="--d:100ms"><i></i>Spice exporters · Thodupuzha, Kerala</span>
        <h1 class="rise" style="--d:220ms">Kerala spices,<br /><span class="g">shipped worldwide.</span></h1>
        <p class="rise" style="--d:360ms">
          Premium cardamom, black pepper, turmeric and more, sourced directly from the farmers of Idukki
          and delivered by container to importers across the globe.
        </p>
        <div class="hero-ctas rise" style="--d:500ms">
          <a href="#contact" class="btn btn-green">Request a quote <span>→</span></a>
          <a href="#collection" class="btn btn-ghost">Explore products</a>
        </div>
      </div>

      <div class="wrap hero-bottom rise" style="--d:700ms">
        <div class="hb-item"><strong>Idukki</strong><span>Origin of our spices</span></div>
        <div class="hb-item"><strong>Kochi port</strong><span>Port of loading</span></div>
        <div class="hb-item"><strong>6 regions</strong><span>Served worldwide</span></div>
        <button class="video-toggle" type="button" (click)="toggle()" [attr.aria-label]="paused ? 'Play video' : 'Pause video'">
          @if (paused) { <svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg> }
          @else { <svg viewBox="0 0 24 24"><path d="M7 5h3v14H7zM14 5h3v14h-3z" /></svg> }
        </button>
      </div>
    </section>
  `,
})
export class Hero implements AfterViewInit {
  @ViewChild('vid') vid!: ElementRef<HTMLVideoElement>;
  paused = false;

  ngAfterViewInit() {
    const v = this.vid.nativeElement;
    v.muted = true; // required for autoplay on mobile browsers
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    Promise.resolve().then(() => {
      if (reduce) { v.pause(); this.paused = true; return; }
      v.play().catch(() => (this.paused = true));
    });
  }

  toggle() {
    const v = this.vid.nativeElement;
    if (v.paused) { v.play(); this.paused = false; } else { v.pause(); this.paused = true; }
  }
}
