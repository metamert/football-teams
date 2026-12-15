import { Component, computed, inject, signal } from '@angular/core';
import { toast } from '@spartan-ng/brain/sonner';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucidePlus, lucideSearch } from '@ng-icons/lucide';
import { HlmAlertImports } from '@spartan-ng/helm/alert';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmEmptyImports } from '@spartan-ng/helm/empty';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmNativeSelectImports } from '@spartan-ng/helm/native-select';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { AuthService } from '../services/auth.service';
import { TeamService } from '../services/team.service';
import { TeamCard } from '../shared/team-card';

@Component({
  imports: [
    RouterLink,
    NgIcon,
    HlmAlertImports,
    HlmButtonImports,
    HlmEmptyImports,
    HlmInputImports,
    HlmNativeSelectImports,
    HlmSkeletonImports,
    HlmSpinnerImports,
    TeamCard,
  ],
  providers: [provideIcons({ lucideSearch, lucidePlus })],
  template: `
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-3xl font-bold tracking-tight">Teams</h1>
        <p class="text-muted-foreground">{{ filtered().length }} of {{ teams.teams().length }} teams</p>
      </div>
      @if (auth.user()) {
        <a hlmBtn routerLink="/teams/new"><ng-icon name="lucidePlus" /> Add team</a>
      }
    </div>

    <div class="mt-6 flex flex-col gap-3 sm:flex-row">
      <div class="relative flex-1">
        <ng-icon
          name="lucideSearch"
          class="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-muted-foreground"
        />
        <input
          hlmInput
          type="search"
          class="w-full pl-8"
          placeholder="Search by team, country or stadium"
          aria-label="Search teams"
          [value]="search()"
          (input)="search.set($any($event.target).value)"
        />
      </div>
      <hlm-native-select
        class="sm:w-56"
        selectClass="w-full"
        aria-label="Filter by league"
        [value]="league()"
        (valueChange)="league.set($event ?? '')"
      >
        <option value="">All leagues</option>
        @for (l of teams.leagues(); track l) {
          <option [value]="l">{{ l }}</option>
        }
      </hlm-native-select>
    </div>

    @if (teams.error(); as error) {
      <div hlmAlert variant="destructive" class="mt-6">
        <h4 hlmAlertTitle>Something went wrong</h4>
        <p hlmAlertDescription>{{ error }}</p>
      </div>
    }

    <div class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      @if (teams.loading()) {
        @for (i of [1, 2, 3, 4, 5, 6]; track i) {
          <div hlmSkeleton class="h-36 rounded-xl"></div>
        }
      } @else {
        @for (team of filtered(); track team.id) {
          <app-team-card [team]="team" />
        } @empty {
          <div hlmEmpty class="col-span-full border">
            @if (teams.teams().length === 0) {
              <div hlmEmptyHeader>
                <h3 hlmEmptyTitle>No teams yet</h3>
                <p hlmEmptyDescription>
                  @if (auth.user()) {
                    Add a team yourself, or load some well-known clubs to get started.
                  } @else {
                    Log in to add the first team.
                  }
                </p>
              </div>
              @if (auth.user()) {
                <div hlmEmptyContent class="flex-row justify-center">
                  <button hlmBtn variant="outline" [disabled]="loadingExamples()" (click)="addExamples()">
                    @if (loadingExamples()) {
                      <hlm-spinner />
                    }
                    Add example teams
                  </button>
                  <a hlmBtn routerLink="/teams/new"><ng-icon name="lucidePlus" /> Add team</a>
                </div>
              }
            } @else {
              <div hlmEmptyHeader>
                <h3 hlmEmptyTitle>No teams found</h3>
                <p hlmEmptyDescription>Try another search or league.</p>
              </div>
            }
          </div>
        }
      }
    </div>
  `,
})
export default class TeamList {
  protected readonly auth = inject(AuthService);
  protected readonly teams = inject(TeamService);

  protected readonly search = signal('');
  protected readonly loadingExamples = signal(false);
  protected readonly league = signal('');

  protected readonly filtered = computed(() => {
    const term = this.search().trim().toLowerCase();
    const league = this.league();
    return this.teams.teams().filter(
      (t) =>
        (!league || t.league === league) &&
        (!term || [t.name, t.country, t.stadium].some((v) => v.toLowerCase().includes(term))),
    );
  });

  protected async addExamples() {
    this.loadingExamples.set(true);
    try {
      const count = await this.teams.addExamples();
      toast.success(`${count} example teams were added.`);
    } catch {
      toast.error('The example teams could not be added.');
    } finally {
      this.loadingExamples.set(false);
    }
  }
}
