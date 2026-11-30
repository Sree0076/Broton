import { Component } from '@angular/core';
import { Header } from './sections/header';
import { Hero } from './sections/hero';
import { Stats } from './sections/stats';
import { About } from './sections/about';
import { Products } from './sections/products';
import { Routes } from './sections/routes';
import { Process } from './sections/process';
import { Logistics } from './sections/logistics';
import { Why } from './sections/why';
import { Cta } from './sections/cta';
import { Contact } from './sections/contact';
import { Footer } from './sections/footer';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [Header, Hero, Stats, About, Products, Routes, Process, Logistics, Why, Cta, Contact, Footer],
  template: `
    <app-header />
    <main>
      <app-hero />
      <app-stats />
      <app-about />
      <app-products />
      <app-routes />
      <app-process />
      <app-logistics />
      <app-why />
      <app-cta />
      <app-contact />
    </main>
    <app-footer />
  `,
})
export class AppComponent {}
