import { Directive, ElementRef, OnDestroy, OnInit, inject, input } from '@angular/core';

/** Adds the `in` class when the element scrolls into view. */
@Directive({ selector: "[reveal]", standalone: true, host: { class: 'reveal' } })
export class Reveal implements OnInit, OnDestroy {
  private el = inject(ElementRef<HTMLElement>);
  revealDelay = input(0);
  private io?: IntersectionObserver;

  ngOnInit() {
    const node = this.el.nativeElement as HTMLElement;
    node.style.transitionDelay = `${this.revealDelay()}ms`;
    if (typeof IntersectionObserver === 'undefined') { node.classList.add('in'); return; }
    this.io = new IntersectionObserver(entries => {
      for (const e of entries) if (e.isIntersecting) { node.classList.add('in'); this.io?.disconnect(); }
    }, { threshold: 0.12 });
    this.io.observe(node);
  }
  ngOnDestroy() { this.io?.disconnect(); }
}
