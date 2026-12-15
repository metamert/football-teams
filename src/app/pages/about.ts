import { Component } from '@angular/core';
import { HlmCardImports } from '@spartan-ng/helm/card';

@Component({
  imports: [HlmCardImports],
  template: `
    <div class="mx-auto max-w-3xl">
      <h1 class="text-3xl font-bold tracking-tight">About this project</h1>
      <p class="mt-3 text-muted-foreground">
        FootballTeams is a single page application made for the course Development of Web Based
        Applications (1IK163) at Linnaeus University, fall term 2026.
      </p>

      <div class="mt-8 grid gap-4 sm:grid-cols-2">
        @for (item of items; track item.title) {
          <section hlmCard>
            <div hlmCardHeader>
              <h2 hlmCardTitle>{{ item.title }}</h2>
              <p hlmCardDescription>{{ item.text }}</p>
            </div>
          </section>
        }
      </div>
    </div>
  `,
})
export default class About {
  protected readonly items = [
    { title: 'Angular', text: 'Standalone components, signals, services and the Angular Router.' },
    { title: 'Firebase', text: 'Cloud Firestore stores the teams; Firebase Authentication handles accounts.' },
    { title: 'Spartan UI + Tailwind', text: 'Cards, buttons, form fields, dialogs and toasts across the whole app.' },
    { title: 'Security', text: 'Only signed-in users can add or delete teams, in the app and in the database rules.' },
  ];
}
