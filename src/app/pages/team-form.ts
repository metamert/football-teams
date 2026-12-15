import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { toast } from '@spartan-ng/brain/sonner';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmNativeSelectImports } from '@spartan-ng/helm/native-select';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { HlmTextareaImports } from '@spartan-ng/helm/textarea';
import { LEAGUES, NewTeam } from '../models/team';
import { TeamService } from '../services/team.service';

const THIS_YEAR = new Date().getFullYear();
const WHOLE_NUMBER = /^\d+$/;

/** Form for adding a team. Every field is validated, and the form cannot be saved while invalid. */
@Component({
  imports: [
    ReactiveFormsModule,
    RouterLink,
    HlmButtonImports,
    HlmCardImports,
    HlmFieldImports,
    HlmInputImports,
    HlmNativeSelectImports,
    HlmSpinnerImports,
    HlmTextareaImports,
  ],
  template: `
    <section hlmCard class="mx-auto max-w-2xl">
      <div hlmCardHeader>
        <h1 hlmCardTitle class="text-2xl">Add a team</h1>
        <p hlmCardDescription>All fields except the description are required.</p>
      </div>

      <form hlmCardContent [formGroup]="form" (ngSubmit)="save()" novalidate>
        <div hlmFieldGroup>
          <div hlmField>
            <label hlmFieldLabel for="name">Team name</label>
            <input hlmInput id="name" formControlName="name" placeholder="Galatasaray" />
            <hlm-field-error validator="required">Enter the team's name.</hlm-field-error>
            <hlm-field-error validator="minlength">The name must be at least 2 characters.</hlm-field-error>
            <hlm-field-error validator="maxlength">The name can be at most 50 characters.</hlm-field-error>
          </div>

          <div class="grid gap-6 sm:grid-cols-2">
            <div hlmField>
              <label hlmFieldLabel for="country">Country</label>
              <input hlmInput id="country" formControlName="country" placeholder="Türkiye" />
              <hlm-field-error validator="required">Enter the country.</hlm-field-error>
              <hlm-field-error validator="minlength">The country must be at least 2 characters.</hlm-field-error>
              <hlm-field-error validator="pattern">Use letters only.</hlm-field-error>
            </div>

            <div hlmField>
              <label hlmFieldLabel for="league">League</label>
              <hlm-native-select selectId="league" selectClass="w-full" class="w-full" formControlName="league">
                <option value="" disabled>Choose a league</option>
                @for (league of leagues; track league) {
                  <option [value]="league">{{ league }}</option>
                }
              </hlm-native-select>
              <hlm-field-error validator="required">Choose a league.</hlm-field-error>
            </div>
          </div>

          <div class="grid gap-6 sm:grid-cols-2">
            <div hlmField>
              <label hlmFieldLabel for="founded">Founded (year)</label>
              <input hlmInput id="founded" type="number" formControlName="founded" placeholder="1905" />
              <hlm-field-error validator="required">Enter the year the club was founded.</hlm-field-error>
              <hlm-field-error validator="min">The year must be 1850 or later.</hlm-field-error>
              <hlm-field-error validator="max">The year cannot be in the future.</hlm-field-error>
              <hlm-field-error validator="pattern">Enter a whole year, like 1905.</hlm-field-error>
            </div>

            <div hlmField>
              <label hlmFieldLabel for="capacity">Stadium capacity</label>
              <input hlmInput id="capacity" type="number" formControlName="capacity" placeholder="52000" />
              <hlm-field-error validator="required">Enter the stadium capacity.</hlm-field-error>
              <hlm-field-error validator="min">The capacity must be at least 1.</hlm-field-error>
              <hlm-field-error validator="max">The capacity can be at most 200,000.</hlm-field-error>
              <hlm-field-error validator="pattern">Enter a whole number.</hlm-field-error>
            </div>
          </div>

          <div hlmField>
            <label hlmFieldLabel for="stadium">Stadium</label>
            <input hlmInput id="stadium" formControlName="stadium" placeholder="RAMS Park" />
            <hlm-field-error validator="required">Enter the stadium's name.</hlm-field-error>
            <hlm-field-error validator="minlength">The stadium must be at least 2 characters.</hlm-field-error>
          </div>

          <div hlmField>
            <label hlmFieldLabel for="logoUrl">Logo URL</label>
            <input hlmInput id="logoUrl" type="url" formControlName="logoUrl" placeholder="https://…/logo.png" />
            <p hlmFieldDescription>A link to an image of the club's crest.</p>
            <hlm-field-error validator="required">Enter a link to the logo.</hlm-field-error>
            <hlm-field-error validator="pattern">The link must start with http:// or https://.</hlm-field-error>
          </div>

          <div hlmField>
            <label hlmFieldLabel for="description">Description (optional)</label>
            <textarea hlmTextarea id="description" rows="4" formControlName="description"></textarea>
            <p hlmFieldDescription>{{ form.controls.description.value.length }} / 500</p>
            <hlm-field-error validator="maxlength">The description can be at most 500 characters.</hlm-field-error>
          </div>

          <div class="flex justify-end gap-2">
            <a hlmBtn variant="outline" routerLink="/teams">Cancel</a>
            <button hlmBtn type="submit" [disabled]="form.invalid || saving()">
              @if (saving()) {
                <hlm-spinner />
              }
              Save team
            </button>
          </div>
        </div>
      </form>
    </section>
  `,
})
export default class TeamForm {
  private readonly teams = inject(TeamService);
  private readonly router = inject(Router);

  protected readonly leagues = LEAGUES;
  protected readonly saving = signal(false);

  protected readonly form = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2), Validators.maxLength(50)],
    }),
    country: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(40),
        Validators.pattern(/^[\p{L} .'-]+$/u),
      ],
    }),
    league: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    founded: new FormControl<number | null>(null, [
      Validators.required,
      Validators.min(1850),
      Validators.max(THIS_YEAR),
      Validators.pattern(WHOLE_NUMBER),
    ]),
    stadium: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2), Validators.maxLength(60)],
    }),
    capacity: new FormControl<number | null>(null, [
      Validators.required,
      Validators.min(1),
      Validators.max(200000),
      Validators.pattern(WHOLE_NUMBER),
    ]),
    logoUrl: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/^https?:\/\/\S+$/)],
    }),
    description: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(500)] }),
  });

  protected async save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const team: NewTeam = {
      name: value.name.trim(),
      country: value.country.trim(),
      league: value.league,
      founded: Number(value.founded),
      stadium: value.stadium.trim(),
      capacity: Number(value.capacity),
      logoUrl: value.logoUrl.trim(),
      description: value.description.trim(),
    };

    this.saving.set(true);
    try {
      const id = await this.teams.add(team);
      toast.success(`${team.name} was added.`);
      this.router.navigate(['/teams', id]);
    } catch {
      toast.error('The team could not be saved. Are you still signed in?');
    } finally {
      this.saving.set(false);
    }
  }
}
