import { AfterViewInit, Component, ElementRef, NgZone, OnDestroy, ViewChild, inject, signal } from '@angular/core';
import { Reveal } from '../reveal.directive';
import { ICONS } from './icons';
import { ROUTES } from '../data';

interface Milestone { label: string; detail: string; icon: string; day: string; }

@Component({
  selector: 'app-logistics',
  standalone: true,
  imports: [Reveal],
  template: `
    <section class="section logistics" id="logistics">
      <div class="wrap logi-grid">
        <div class="logi-copy" reveal>
          <p class="eyebrow">Logistics &amp; Compliance</p>
          <h2>Every container, <span class="g">handled end to end.</span></h2>
          <p class="lede">
            From the farm gate to your destination port, we coordinate haulage, stuffing, documentation and sea freight,
            and keep you informed at every milestone.
          </p>
          <ul class="caps">
            @for (c of caps; track c.title) {
              <li>
                <svg viewBox="0 0 24 24"><path [attr.d]="icon(c.icon)" /></svg>
                <div><strong>{{ c.title }}</strong><span>{{ c.text }}</span></div>
              </li>
            }
          </ul>
          <div class="regions">
            <small>Regions served</small>
            <p>@for (r of regions; track r; let last = $last) { {{ r }}@if (!last) {<i>·</i>} }</p>
          </div>
        </div>

        <!-- animated sample shipment -->
        <div class="tracker" reveal [revealDelay]="150" #tracker aria-label="Sample shipment progress">
          <div class="tr-head">
            <span class="tr-tag"><i></i>Sample shipment</span>
            <span class="tr-id">BRTU 482913 7</span>
          </div>
          <div class="tr-meta">20' FCL · Green Cardamom · 8mm bold</div>
          <div class="tr-route">
            <div><strong>Kochi</strong><small>INCOK · India</small></div>
            <div class="tr-line">
              <span class="tr-fill" [style.width.%]="progress()"></span>
              <span class="tr-ship" [style.left.%]="progress()">
                <svg viewBox="0 0 24 24"><path [attr.d]="icon('ship')" /></svg>
              </span>
            </div>
            <div class="r"><strong>Rotterdam</strong><small>NLRTM · Netherlands</small></div>
          </div>
          <ol class="tr-steps">
            @for (m of milestones; track m.label; let i = $index) {
              <li [class.done]="i < step()" [class.now]="i === step()">
                <span class="tr-ic"><svg viewBox="0 0 24 24"><path [attr.d]="icon(i < step() ? 'check' : m.icon)" /></svg></span>
                <div><strong>{{ m.label }}</strong><small>{{ m.detail }}</small></div>
                <em>{{ m.day }}</em>
              </li>
            }
          </ol>
        </div>
      </div>

      <!-- fine line port scene: crane, departing vessel, truck on the coast road -->
      <div class="horizon" aria-hidden="true">
        <svg viewBox="0 0 1200 130" preserveAspectRatio="xMidYMax slice">
          <g class="hz-line">
            <path d="M0 96 H200" />
            <path d="M200 96 H1200" class="hz-water" />
            <path d="M0 118 H1200" class="hz-road" />
          </g>
          <!-- quay containers -->
          <g class="hz-stroke">
            <rect x="16" y="80" width="26" height="16" /><rect x="42" y="80" width="26" height="16" /><rect x="16" y="64" width="26" height="16" />
            <rect x="72" y="80" width="26" height="16" /><rect x="98" y="80" width="26" height="16" /><rect x="72" y="64" width="26" height="16" /><rect x="98" y="64" width="26" height="16" />
            <!-- ship-to-shore crane -->
            <path d="M138 96 L150 22 M176 96 L168 22 M141 76 H173 M144 54 H171 M141 76 L171 54 M146 34 H170" />
            <path d="M120 22 H260 M150 22 L160 6 L168 22 M160 6 L122 22 M160 6 L258 22" />
            <path d="M226 22 V40 M220 40 H232" class="hz-hook" />
          </g>
          <!-- vessel -->
          <g class="hz-ship">
            <path class="hz-hull" d="M6 30 H286 L300 30 L292 46 H14 L6 38 Z" />
            <path class="hz-stroke" d="M16 30 V10 H40 V30 M26 10 V2 H33 V10" />
            <g class="hz-stroke">
              @for (x of stack; track x) { <rect [attr.x]="x" y="22" width="14" height="8" /><rect [attr.x]="x" [attr.y]="x % 3 ? 14 : 22" width="14" height="8" /> }
            </g>
            <path class="hz-wake" d="M6 44 q-40 -2 -90 2" />
          </g>
          <!-- truck on the coast road -->
          <g class="hz-truck hz-stroke">
            <rect x="0" y="102" width="30" height="12" /><path d="M32 106 h8 l5 5 v5 h-13 z" />
            <circle cx="7" cy="117" r="2.4" /><circle cx="24" cy="117" r="2.4" /><circle cx="40" cy="117" r="2.4" />
          </g>
        </svg>
      </div>
    </section>
  `,
})
export class Logistics implements AfterViewInit, OnDestroy {
  readonly regions = ROUTES.map(r => r.name);
  readonly stack = [52, 68, 84, 100, 116, 132, 148, 164, 180, 196, 212, 228, 244, 260];
  readonly caps = [
    { icon: 'truck', title: 'Inland haulage', text: 'From our facility to the port of loading.' },
    { icon: 'box', title: 'Packing & stuffing', text: 'Bulk bags, vacuum or private-label packs, sealed in container.' },
    { icon: 'doc', title: 'Export documentation', text: 'Paperwork prepared to meet destination requirements.' },
    { icon: 'ship', title: 'Sea freight & tracking', text: 'Space booked and cargo followed until arrival.' },
  ];
  readonly milestones: Milestone[] = [
    { label: 'Sourced from farmers', detail: 'Idukki, Kerala', icon: 'leaf', day: 'Day 1' },
    { label: 'Graded & packed', detail: 'Cleaned, sorted, quality checked', icon: 'seal', day: 'Day 3' },
    { label: 'Container stuffed & sealed', detail: 'Thodupuzha facility', icon: 'box', day: 'Day 5' },
    { label: 'Trucked to port', detail: 'Kochi container terminal', icon: 'truck', day: 'Day 6' },
    { label: 'Vessel departed', detail: 'Arabian Sea', icon: 'ship', day: 'Day 8' },
    { label: 'In transit', detail: 'Red Sea · Suez · Mediterranean', icon: 'globe', day: 'Day 18' },
    { label: 'Arrived at destination', detail: 'Port of Rotterdam', icon: 'anchor', day: 'Day 28' },
  ];
  private readonly positions = [0, 2, 5, 9, 16, 58, 100];
  readonly step = signal(0);
  readonly progress = signal(0);

  @ViewChild('tracker') tracker!: ElementRef<HTMLElement>;
  private zone = inject(NgZone);
  private timer: ReturnType<typeof setTimeout> | undefined;
  private io?: IntersectionObserver;
  private running = false;

  icon(k: string) { return ICONS[k]; }

  ngAfterViewInit() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { this.step.set(4); this.progress.set(16); return; }
    this.io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !this.running) { this.running = true; this.tick(); }
      if (!e.isIntersecting) { this.running = false; clearTimeout(this.timer); }
    }, { threshold: 0.3 });
    this.io.observe(this.tracker.nativeElement);
  }

  private tick() {
    if (!this.running) return;
    const s = this.step();
    this.progress.set(this.positions[s]);
    // linger at sea and at the destination, move briskly through the shore-side steps
    const hold = s === 5 ? 3600 : s === this.milestones.length - 1 ? 4200 : 1700;
    this.timer = setTimeout(() => {
      this.zone.run(() => this.step.set(s >= this.milestones.length - 1 ? 0 : s + 1));
      this.tick();
    }, hold);
  }

  ngOnDestroy() {
    clearTimeout(this.timer);
    this.io?.disconnect();
  }
}
