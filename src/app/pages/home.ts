import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideBuilding2, lucideGlobe, lucidePlus, lucideTrophy } from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { AuthService } from '../services/auth.service';
import { TeamService } from '../services/team.service';
import { TeamCard } from '../shared/team-card';

@Component({
  imports: [RouterLink, NgIcon, HlmButtonImports, HlmCardImports, HlmSkeletonImports, TeamCard],
  providers: [provideIcons({ lucidePlus, lucideTrophy, lucideGlobe, lucideBuilding2 })],
  template: `
    <section class="py-10 text-center sm:py-16">
      <p class="text-sm font-medium text-muted-foreground">Clubs, leagues and stadiums</p>
      <h1 class="mx-auto mt-3 max-w-2xl text-4xl font-bold tracking-tight sm:text-5xl">
        Football teams from all over the world
      </h1>
      <p class="mx-auto mt-4 max-w-xl text-muted-foreground">
        Browse clubs, see where they play and when they were founded. Sign in to add your own
        team to the collection.
      </p>
      <div class="mt-8 flex flex-wrap justify-center gap-3">
        <a hlmBtn size="lg" routerLink="/teams">Browse teams</a>
        @if (auth.user()) {
          <a hlmBtn size="lg" variant="outline" routerLink="/teams/new">
            <ng-icon name="lucidePlus" /> Add a team
          </a>
        } @else {
          <a hlmBtn size="lg" variant="outline" routerLink="/register">Create an account</a>
        }
      </div>
    </section>

    <section class="grid gap-4 sm:grid-cols-3" aria-label="Statistics">
      @for (stat of stats(); track stat.label) {
        <div hlmCard>
          <div hlmCardContent class="flex items-center gap-4">
            <span class="flex size-10 items-center justify-center rounded-md bg-muted">
              <ng-icon [name]="stat.icon" />
            </span>
            <div>
              <p class="text-2xl font-bold">{{ stat.value }}</p>
              <p class="text-sm text-muted-foreground">{{ stat.label }}</p>
            </div>
          </div>
        </div>
      }
    </section>

    <section class="mt-12">
      <div class="mb-4 flex items-end justify-between">
        <h2 class="text-2xl font-semibold tracking-tight">Featured teams</h2>
        <a hlmBtn variant="link" routerLink="/teams">See all teams</a>
      </div>
      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        @if (teams.loading()) {
          @for (i of [1, 2, 3]; track i) {
            <div hlmSkeleton class="h-36 rounded-xl"></div>
          }
        } @else {
          @for (team of featured(); track team.id) {
            <app-team-card [team]="team" />
          } @empty {
            <p class="text-muted-foreground">No teams yet.</p>
          }
        }
      </div>
    </section>
  `,
})
export default class Home {
  protected readonly auth = inject(AuthService);
  protected readonly teams = inject(TeamService);

  protected readonly featured = computed(() => this.teams.teams().slice(0, 6));
  protected readonly stats = computed(() => {
    const all = this.teams.teams();
    return [
      { icon: 'lucideTrophy', label: 'Teams', value: all.length },
      { icon: 'lucideGlobe', label: 'Countries', value: new Set(all.map((t) => t.country)).size },
      { icon: 'lucideBuilding2', label: 'Leagues', value: this.teams.leagues().length },
    ];
  });
}
