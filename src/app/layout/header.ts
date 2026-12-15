import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideLogIn, lucideLogOut, lucideMenu, lucideTrophy, lucideX } from '@ng-icons/lucide';
import { toast } from '@spartan-ng/brain/sonner';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { AuthService } from '../services/auth.service';

/** Header with the site name and the navigation menu (Angular Router links). */
@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive, NgIcon, HlmButtonImports],
  providers: [provideIcons({ lucideTrophy, lucideLogIn, lucideLogOut, lucideMenu, lucideX })],
  template: `
    <header class="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
      <div class="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4">
        <a routerLink="/" class="flex items-center gap-2 font-bold tracking-tight">
          <span class="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <ng-icon name="lucideTrophy" />
          </span>
          FootballTeams
        </a>

        <nav class="hidden items-center gap-1 md:flex" aria-label="Main menu">
          @for (link of links(); track link.path) {
            <a
              hlmBtn
              variant="ghost"
              [routerLink]="link.path"
              routerLinkActive="bg-muted"
              [routerLinkActiveOptions]="{ exact: link.path === '/' }"
              >{{ link.label }}</a
            >
          }
        </nav>

        <div class="ml-auto hidden items-center gap-2 md:flex">
          @if (auth.user(); as user) {
            <span class="text-sm text-muted-foreground">{{ user.email }}</span>
            <button hlmBtn variant="outline" (click)="logout()">
              <ng-icon name="lucideLogOut" /> Log out
            </button>
          } @else {
            <a hlmBtn variant="ghost" routerLink="/login">
              <ng-icon name="lucideLogIn" /> Log in
            </a>
            <a hlmBtn routerLink="/register">Sign up</a>
          }
        </div>

        <button
          hlmBtn
          variant="ghost"
          size="icon"
          class="ml-auto md:hidden"
          [attr.aria-label]="menuOpen() ? 'Close menu' : 'Open menu'"
          (click)="menuOpen.set(!menuOpen())"
        >
          <ng-icon [name]="menuOpen() ? 'lucideX' : 'lucideMenu'" />
        </button>
      </div>

      @if (menuOpen()) {
        <nav class="flex flex-col gap-1 border-t px-4 py-3 md:hidden" aria-label="Mobile menu">
          @for (link of links(); track link.path) {
            <a
              hlmBtn
              variant="ghost"
              class="justify-start"
              [routerLink]="link.path"
              (click)="menuOpen.set(false)"
              >{{ link.label }}</a
            >
          }
          @if (auth.user()) {
            <button hlmBtn variant="outline" (click)="logout()">Log out</button>
          } @else {
            <a hlmBtn variant="outline" routerLink="/login" (click)="menuOpen.set(false)">Log in</a>
            <a hlmBtn routerLink="/register" (click)="menuOpen.set(false)">Sign up</a>
          }
        </nav>
      }
    </header>
  `,
})
export class Header {
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  protected readonly menuOpen = signal(false);

  protected links() {
    const links = [
      { path: '/', label: 'Home' },
      { path: '/teams', label: 'Teams' },
    ];
    if (this.auth.user()) links.push({ path: '/teams/new', label: 'Add team' });
    links.push({ path: '/about', label: 'About' });
    return links;
  }

  protected async logout() {
    await this.auth.logout();
    this.menuOpen.set(false);
    toast.success('You are logged out.');
    this.router.navigate(['/']);
  }
}
