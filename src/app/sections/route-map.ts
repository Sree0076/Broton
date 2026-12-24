import { AfterViewInit, Component, ElementRef, Input, NgZone, OnDestroy, QueryList, ViewChild, ViewChildren, inject } from '@angular/core';
import { KOCHI, ROUTES } from '../data';
import { DOTS_PATH } from '../dots';

const K = 1000 / 260;
const proj = ([lon, lat]: [number, number]) => [(lon + 100) * K, (65 - lat) * K] as const;

/** Catmull-Rom spline through the points, as an SVG cubic path. */
function smooth(pts: (readonly [number, number])[]) {
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d;
}

const SPEED = 42; // map units per second: a steady cruising speed for every vessel

/** Dotted world map with vessels sailing real sea lanes out of Kerala. */
@Component({
  selector: 'app-route-map',
  standalone: true,
  template: `
    <svg [attr.viewBox]="view" #svg role="img" aria-label="Shipping routes from Kerala to the Middle East, Europe, the United Kingdom, North America, South-East Asia and Australia">
      <defs>
        <radialGradient id="rm-glow"><stop offset="0" stop-color="#D8B57A" stop-opacity=".9" /><stop offset="1" stop-color="#D8B57A" stop-opacity="0" /></radialGradient>
        <linearGradient id="rm-fade" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".0" /><stop offset=".25" stop-color="#fff" stop-opacity=".9" /><stop offset="1" stop-color="#fff" stop-opacity="1" /></linearGradient>
      </defs>
      <path [attr.d]="dots" class="rm-dots" />
      @for (r of paths; track r.name) {
        <path [attr.d]="r.d" class="rm-lane" />
        <path #trail [attr.d]="r.d" class="rm-trail" />
      }
      @for (r of paths; track r.name) {
        <g [attr.transform]="'translate(' + r.end[0] + ',' + r.end[1] + ')'" class="rm-port">
          <circle r="7" class="rm-ping" /><circle r="2.6" class="rm-dot" />
          @if (labels && r.end[0] >= labelMinX && r.end[0] <= labelMaxX) { <text [attr.x]="r.dx" [attr.y]="r.dy">{{ r.name }}</text> }
        </g>
      }
      @for (r of paths; track r.name) {
        <g #vessel opacity="0" class="rm-vessel">
          <circle r="9" fill="url(#rm-glow)" />
          <path d="M5 0 L1.5 -2.4 L-5 -2.4 L-5 2.4 L1.5 2.4 Z" />
        </g>
      }
      <g [attr.transform]="'translate(' + origin[0] + ',' + origin[1] + ')'" class="rm-origin">
        <circle r="14" class="rm-pulse" /><circle r="4.5" />
        @if (labels) { <text x="9" y="18">Kerala</text> }
      </g>
    </svg>
  `,
})
export class RouteMap implements AfterViewInit, OnDestroy {
  @Input() labels = true;
  /** visible area of the world map (projected units) */
  @Input() view = '40 10 960 405';
  /** only label ports whose x lies inside this range (keeps labels clear of overlapping text) */
  @Input() labelMinX = 0;
  @Input() labelMaxX = 1000;
  readonly dots = DOTS_PATH;
  readonly origin = proj(KOCHI);
  readonly paths = ROUTES.map(r => {
    const pts = r.points.map(proj);
    return { name: r.name, d: smooth(pts), end: pts[pts.length - 1], dx: r.labelDx ?? 8, dy: r.labelDy ?? -8 };
  });

  @ViewChild('svg') svg!: ElementRef<SVGSVGElement>;
  @ViewChildren('trail') trails!: QueryList<ElementRef<SVGPathElement>>;
  @ViewChildren('vessel') vessels!: QueryList<ElementRef<SVGGElement>>;
  private zone = inject(NgZone);
  private raf = 0;
  private io?: IntersectionObserver;
  private visible = false;

  ngAfterViewInit() {
    const trails = this.trails.map(t => t.nativeElement);
    const ships = this.vessels.map(s => s.nativeElement);
    const lens = trails.map(t => t.getTotalLength());
    trails.forEach((t, i) => (t.style.strokeDasharray = `0 ${lens[i]}`));
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      trails.forEach((t, i) => (t.style.strokeDasharray = `${lens[i]} ${lens[i]}`));
      return;
    }
    const state = lens.map((len, i) => ({ t: -i * 1.6, dur: len / SPEED, pause: 3 }));
    this.zone.runOutsideAngular(() => {
      this.io = new IntersectionObserver(([e]) => (this.visible = e.isIntersecting), { threshold: 0.02 });
      this.io.observe(this.svg.nativeElement);
      let last = performance.now();
      const loop = (now: number) => {
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        if (this.visible) {
          state.forEach((s, i) => {
            s.t += dt;
            if (s.t > s.dur + s.pause) s.t = 0;
            if (s.t < 0) return;
            const len = lens[i];
            const raw = Math.min(1, s.t / s.dur);
            // vessels ease out of Kochi and ease into the destination port
            const p = raw < 0.05 ? (raw / 0.05) ** 2 * 0.025 : raw > 0.95 ? 1 - ((1 - raw) / 0.05) ** 2 * 0.025 : 0.025 + ((raw - 0.05) / 0.9) * 0.95;
            const at = p * len;
            const pt = trails[i].getPointAtLength(at);
            const a = trails[i].getPointAtLength(Math.min(len, at + 1.5));
            const b = trails[i].getPointAtLength(Math.max(0, at - 1.5));
            const ang = (Math.atan2(a.y - b.y, a.x - b.x) * 180) / Math.PI;
            const fade = s.t > s.dur ? Math.max(0, 1 - (s.t - s.dur) / s.pause) : Math.min(1, raw / 0.03);
            ships[i].setAttribute('transform', `translate(${pt.x.toFixed(2)},${pt.y.toFixed(2)}) rotate(${ang.toFixed(1)})`);
            ships[i].setAttribute('opacity', fade.toFixed(2));
            trails[i].style.strokeDasharray = `${at.toFixed(1)} ${len}`;
            trails[i].style.opacity = fade.toFixed(2);
          });
        }
        this.raf = requestAnimationFrame(loop);
      };
      this.raf = requestAnimationFrame(loop);
    });
  }

  ngOnDestroy() {
    cancelAnimationFrame(this.raf);
    this.io?.disconnect();
  }
}
