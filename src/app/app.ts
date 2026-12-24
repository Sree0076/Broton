import { Component } from '@angular/core';
import { Header } from './sections/header';
import { Film } from './film/film';
import { Stats } from './sections/stats';
import { About } from './sections/about';
import { Products } from './sections/products';
import { Routes } from './sections/routes';
import { Process } from './sections/process';
import { Logistics } from './sections/logistics';
import { Why } from './sections/why';
import { Cta } from './sections/cta';
import { Footer } from './sections/footer';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [Header, Film, Stats, About, Products, Routes, Process, Logistics, Why, Cta, Footer],
  template: `
    <app-header />
    <main>
      <app-film />
      <app-stats />
      <app-about />
      <app-products />
      <app-routes />
      <app-process />
      <app-logistics />
      <app-why />
      <app-cta />
    </main>
    <app-footer />
  `,
})
export class AppComponent {}
