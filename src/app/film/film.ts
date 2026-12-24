import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild, inject, NgZone, signal } from '@angular/core';

@Component({
  selector: 'app-film',
  standalone: true,
  imports: [],
  template: `
    <section class="film" id="top" #root>
      <div class="stage">
        <video #video class="film-video" muted playsinline preload="auto" disablePictureInPicture controlsList="nodownload noplaybackrate"
          poster="assets/img/film-poster.jpg" aria-label="A cinematic journey from Kerala spice plantations to global shipping">
          <source src="assets/video/broton-scroll-film.mp4" type="video/mp4" />
        </video>
        <div class="stage-shade"></div>

        <div class="hero-copy" [class.copy-hidden]="time() > 3.2">
          <p class="film-kicker">BROTON · KERALA SPICE EXPORTS</p>
          <h1>From Kerala<br/><span>to the world.</span></h1>
          <p>Authentic spices. Thoughtful preparation. Global connections.</p>
          <a href="#contact" class="btn btn-gold">Start an enquiry</a>
          <span class="scroll-cue"><i></i> Scroll to explore</span>
        </div>

        <div class="scene-copy" [class.visible]="showProducts()">
          <span class="scene-index">04 / OUR COLLECTION</span>
          <h2>Nature's finest,<br/>ready for the world.</h2>
          <p>Explore the spices at the heart of every shipment.</p>
        </div>
        <div class="product-pins" [class.visible]="showProducts()" aria-label="Featured products">
          <button type="button" class="product-pin pin-cardamom" (click)="pick('Green Cardamom')">Cardamom <b>+</b></button>
          <button type="button" class="product-pin pin-pepper" (click)="pick('Black Pepper')">Black pepper <b>+</b></button>
          <button type="button" class="product-pin pin-turmeric" (click)="pick('Turmeric')">Turmeric <b>+</b></button>
          <button type="button" class="product-pin pin-chilli" (click)="pick('Dried Red Chilli')">Dried chilli <b>+</b></button>
        </div>

        <div class="scene-copy exploded-copy" [class.visible]="showExploded()">
          <span class="scene-index">05 / EXPORT READINESS</span>
          <h2>Every detail.<br/>Handled with care.</h2>
          <p>Carefully prepared cargo, ready for its next destination.</p>
        </div>

        <div class="end-copy" [class.visible]="showEndCopy()">
          <span class="scene-index">FROM KERALA TO THE WORLD</span>
          <h2>Rooted in origin.<br/>Ready for every destination.</h2>
        </div>

        <div class="brand-endcard" [class.visible]="showBrand()" aria-label="Broton — Sourcing from the Finest">
          <span class="brand-endcard-rule"></span>
          <p class="brand-endcard-name">BROTON</p>
          <p class="brand-endcard-tagline">SOURCING FROM THE FINEST</p>
          <span class="brand-endcard-rule bottom"></span>
        </div>
        <div class="film-progress" aria-hidden="true"><span [style.transform]="'scaleX(' + progress() + ')' "></span></div>
      </div>
      <div class="track" #track aria-hidden="true"></div>
    </section>
  `,
})
export class Film implements AfterViewInit, OnDestroy {
  @ViewChild('root') root!: ElementRef<HTMLElement>;
  @ViewChild('track') track!: ElementRef<HTMLElement>;
  @ViewChild('video') video!: ElementRef<HTMLVideoElement>;

  readonly time = signal(0);
  readonly progress = signal(0);
  readonly showProducts = signal(false);
  readonly showExploded = signal(false);
  readonly showEndCopy = signal(false);
  readonly showBrand = signal(false);

  private zone = inject(NgZone);
  private raf = 0;
  private duration = 29.29;
  private target = 0;
  private dead = false;
  private lastSeekTarget = -1;
  private lastOverlayTime = -1;
  private reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  ngAfterViewInit() {
    const video = this.video.nativeElement;
    video.addEventListener('loadedmetadata', this.onMetadata);
    video.addEventListener('error', this.onVideoError);
    if (video.readyState >= 1) this.onMetadata();
    if (this.reduced) {
      video.currentTime = 1;
      this.time.set(1);
      return;
    }
    this.zone.runOutsideAngular(() => {
      this.raf = requestAnimationFrame(this.tick);
      addEventListener('scroll', this.onScroll, { passive: true });
      addEventListener('resize', this.onScroll, { passive: true });
    });
  }

  private onMetadata = () => {
    const d = this.video.nativeElement.duration;
    if (Number.isFinite(d) && d > 0) this.duration = d;
    this.video.nativeElement.pause();
    this.updateTarget();
  };

  private onVideoError = () => console.error('Broton film video could not be loaded. Check assets/video/broton-scroll-film.mp4.');

  private onScroll = () => this.updateTarget();

  private updateTarget() {
    if (this.dead || !this.track) return;
    // Keep the final sea frame pinned for a deliberate brand reveal before
    // the sticky film releases and the normal website begins scrolling.
    const holdDistance = Math.min(innerHeight * 1.15, this.track.nativeElement.offsetHeight * 0.3);
    const distance = Math.max(1, this.track.nativeElement.offsetHeight - innerHeight - holdDistance);
    const travelled = Math.max(0, -this.root.nativeElement.getBoundingClientRect().top - innerHeight);
    this.target = Math.max(0, Math.min(1, travelled / distance)) * this.duration;
  }

  private tick = () => {
    if (this.dead) return;
    this.raf = requestAnimationFrame(this.tick);
    const v = this.video.nativeElement;
    const safeTarget = Math.max(0, Math.min(this.duration - 0.04, this.target));
    // Never queue another seek while the browser is decoding the previous one.
    // Repeated currentTime writes during a scroll gesture cause visible stalls.
    if (v.readyState >= 2 && !v.seeking && Math.abs(safeTarget - v.currentTime) > 0.08
        && Math.abs(safeTarget - this.lastSeekTarget) > 0.06) {
      try {
        v.currentTime = safeTarget;
        this.lastSeekTarget = safeTarget;
      } catch { /* the next animation frame will retry after metadata is ready */ }
    }
    if (Math.abs(this.target - this.lastOverlayTime) > 0.06) {
      this.lastOverlayTime = this.target;
      this.zone.run(() => this.syncOverlay(this.target));
    }
  };

  private syncOverlay(t: number) {
    this.time.set(t);
    this.progress.set(Math.max(0, Math.min(1, t / this.duration)));
    // Timeline: open-container product reveal, inserted roof/exploded clip, ship, then underwater.
    this.showProducts.set(t >= 11.8 && t < 16.15);
    this.showExploded.set(t >= 16.15 && t < 21.2);
    this.showEndCopy.set(t >= 22.8 && t < 27.15);
    this.showBrand.set(t >= 27.15);
  }

  pick(name: string) { window.dispatchEvent(new CustomEvent('brotonproduct', { detail: name })); }

  ngOnDestroy() {
    this.dead = true;
    cancelAnimationFrame(this.raf);
    removeEventListener('scroll', this.onScroll);
    removeEventListener('resize', this.onScroll);
    const v = this.video?.nativeElement;
    v?.removeEventListener('loadedmetadata', this.onMetadata);
    v?.removeEventListener('error', this.onVideoError);
  }
}
