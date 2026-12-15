import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCalendar, lucideMapPin } from '@ng-icons/lucide';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { Team } from '../models/team';
import { TeamCrest } from './team-crest';

@Component({
  selector: 'app-team-card',
  imports: [RouterLink, NgIcon, HlmCardImports, HlmBadgeImports, TeamCrest],
  providers: [provideIcons({ lucideMapPin, lucideCalendar })],
  template: `
    <a [routerLink]="['/teams', team().id]" class="group block h-full">
      <section hlmCard class="h-full transition-shadow group-hover:shadow-md">
        <div hlmCardContent class="flex items-center gap-4">
          <app-team-crest class="size-16 shrink-0" [name]="team().name" [logoUrl]="team().logoUrl" />
          <div class="min-w-0">
            <h3 class="truncate font-semibold group-hover:underline">{{ team().name }}</h3>
            <span hlmBadge variant="secondary" class="mt-1">{{ team().league }}</span>
          </div>
        </div>
        <div hlmCardFooter class="gap-4 text-sm text-muted-foreground">
          <span class="flex items-center gap-1">
            <ng-icon name="lucideMapPin" /> {{ team().country }}
          </span>
          <span class="flex items-center gap-1">
            <ng-icon name="lucideCalendar" /> {{ team().founded }}
          </span>
        </div>
      </section>
    </a>
  `,
})
export class TeamCard {
  readonly team = input.required<Team>();
}
