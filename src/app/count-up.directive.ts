import { Directive, ElementRef, OnDestroy, OnInit, inject, input } from '@angular/core';

/** Animates a number from 0 to `countUp` when it scrolls into view. */
@Directive({ selector: '[countUp]', standalone: true })
export class CountUp implements OnInit, OnDestroy {
  private el = inject(ElementRef<HTMLElement>);
  countUp = input.required<number>();
  suffix = input('');
  private io?: IntersectionObserver;

  ngOnInit() {
    const node = this.el.nativeElement as HTMLElement;
    const end = this.countUp();
    node.textContent = `${end}${this.suffix()}`;
    if (typeof IntersectionObserver === 'undefined' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    node.textContent = `0${this.suffix()}`;
    this.io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      this.io?.disconnect();
      const t0 = performance.now(), dur = 1400;
      const tick = (t: number) => {
        const p = Math.min(1, (t - t0) / dur), eased = 1 - Math.pow(1 - p, 3);
        node.textContent = `${Math.round(end * eased)}${this.suffix()}`;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    this.io.observe(node);
  }
  ngOnDestroy() { this.io?.disconnect(); }
}
