import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  imports: [RouterLink],
  template: `
    <footer class="border-t bg-muted/40">
      <div
        class="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between"
      >
        <p>© {{ year }} FootballTeams · Project in 1IK163, Linnaeus University</p>
        <nav class="flex gap-4" aria-label="Footer menu">
          <a routerLink="/teams" class="hover:text-foreground">Teams</a>
          <a routerLink="/about" class="hover:text-foreground">About</a>
        </nav>
      </div>
    </footer>
  `,
})
export class Footer {
  protected readonly year = new Date().getFullYear();
}
