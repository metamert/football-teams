import { Component, computed, input, signal } from '@angular/core';

/** Shows the team's logo, or its initials when there is no logo or it fails to load. */
@Component({
  selector: 'app-team-crest',
  template: `
    @if (logoUrl() && !failed()) {
      <img
        [src]="logoUrl()"
        [alt]="name() + ' logo'"
        class="size-full object-contain"
        (error)="failed.set(true)"
      />
    } @else {
      <span class="font-semibold text-muted-foreground">{{ initials() }}</span>
    }
  `,
  host: { class: 'flex items-center justify-center overflow-hidden rounded-lg bg-muted p-2' },
})
export class TeamCrest {
  readonly name = input.required<string>();
  readonly logoUrl = input<string>('');

  protected readonly failed = signal(false);
  protected readonly initials = computed(() =>
    this.name()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join(''),
  );
}
