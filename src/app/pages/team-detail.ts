import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideArrowLeft, lucideTrash2 } from '@ng-icons/lucide';
import { toast } from '@spartan-ng/brain/sonner';
import { HlmAlertDialogImports } from '@spartan-ng/helm/alert-dialog';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmEmptyImports } from '@spartan-ng/helm/empty';
import { HlmSeparatorImports } from '@spartan-ng/helm/separator';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { AuthService } from '../services/auth.service';
import { TeamService } from '../services/team.service';
import { TeamCrest } from '../shared/team-crest';

@Component({
  imports: [
    DecimalPipe,
    RouterLink,
    NgIcon,
    HlmAlertDialogImports,
    HlmBadgeImports,
    HlmButtonImports,
    HlmCardImports,
    HlmEmptyImports,
    HlmSeparatorImports,
    HlmSkeletonImports,
    TeamCrest,
  ],
  providers: [provideIcons({ lucideArrowLeft, lucideTrash2 })],
  template: `
    <a hlmBtn variant="ghost" routerLink="/teams" class="-ml-2.5 mb-4">
      <ng-icon name="lucideArrowLeft" /> All teams
    </a>

    @if (teams.loading()) {
      <div hlmSkeleton class="h-80 rounded-xl"></div>
    } @else if (team(); as team) {
      <section hlmCard>
        <div hlmCardContent class="flex flex-col gap-6 sm:flex-row sm:items-center">
          <app-team-crest class="size-28 shrink-0" [name]="team.name" [logoUrl]="team.logoUrl" />
          <div class="flex-1">
            <span hlmBadge variant="secondary">{{ team.league }}</span>
            <h1 class="mt-2 text-3xl font-bold tracking-tight">{{ team.name }}</h1>
            <p class="text-muted-foreground">{{ team.country }}</p>
          </div>

          @if (auth.user()) {
            <hlm-alert-dialog>
              <button hlmAlertDialogTrigger hlmBtn variant="destructive">
                <ng-icon name="lucideTrash2" /> Delete
              </button>
              <hlm-alert-dialog-content *hlmAlertDialogPortal="let ctx">
                <hlm-alert-dialog-header>
                  <h2 hlmAlertDialogTitle>Delete {{ team.name }}?</h2>
                  <p hlmAlertDialogDescription>
                    The team will be removed from the database for everyone. This cannot be undone.
                  </p>
                </hlm-alert-dialog-header>
                <hlm-alert-dialog-footer>
                  <button hlmAlertDialogCancel>Cancel</button>
                  <button
                    hlmAlertDialogAction
                    variant="destructive"
                    [disabled]="deleting()"
                    (click)="delete(team.id, team.name, ctx)"
                  >
                    Delete team
                  </button>
                </hlm-alert-dialog-footer>
              </hlm-alert-dialog-content>
            </hlm-alert-dialog>
          }
        </div>

        <hlm-separator />

        <div hlmCardContent>
          <dl class="grid gap-6 sm:grid-cols-4">
            <div>
              <dt class="text-sm text-muted-foreground">Founded</dt>
              <dd class="text-lg font-semibold">{{ team.founded }}</dd>
            </div>
            <div>
              <dt class="text-sm text-muted-foreground">Stadium</dt>
              <dd class="text-lg font-semibold">{{ team.stadium }}</dd>
            </div>
            <div>
              <dt class="text-sm text-muted-foreground">Capacity</dt>
              <dd class="text-lg font-semibold">{{ team.capacity | number }}</dd>
            </div>
            <div>
              <dt class="text-sm text-muted-foreground">Country</dt>
              <dd class="text-lg font-semibold">{{ team.country }}</dd>
            </div>
          </dl>
          @if (team.description) {
            <p class="mt-6 leading-relaxed">{{ team.description }}</p>
          }
        </div>
      </section>
    } @else {
      <div hlmEmpty class="border">
        <div hlmEmptyHeader>
          <h1 hlmEmptyTitle>Team not found</h1>
          <p hlmEmptyDescription>It may have been deleted.</p>
        </div>
        <div hlmEmptyContent>
          <a hlmBtn routerLink="/teams">Back to teams</a>
        </div>
      </div>
    }
  `,
})
export default class TeamDetail {
  /** The :id from the URL, bound by the router. */
  readonly id = input.required<string>();

  protected readonly auth = inject(AuthService);
  protected readonly teams = inject(TeamService);
  private readonly router = inject(Router);

  protected readonly team = computed(() => this.teams.teams().find((t) => t.id === this.id()));
  protected readonly deleting = signal(false);

  protected async delete(id: string, name: string, dialog: { close: () => void }) {
    this.deleting.set(true);
    try {
      await this.teams.remove(id);
      dialog.close();
      toast.success(`${name} was deleted.`);
      this.router.navigate(['/teams']);
    } catch {
      toast.error('The team could not be deleted.');
    } finally {
      this.deleting.set(false);
    }
  }
}
