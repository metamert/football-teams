import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HlmToasterImports } from '@spartan-ng/helm/sonner';
import { Footer } from './layout/footer';
import { Header } from './layout/header';

/** Page layout: header with the menu, the main area for the routed page, and the footer. */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header, Footer, HlmToasterImports],
  template: `
    <div class="flex min-h-screen flex-col">
      <app-header />
      <main class="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <router-outlet />
      </main>
      <app-footer />
    </div>
    <hlm-toaster position="top-center" />
  `,
})
export class App {}
