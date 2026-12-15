import { Component, inject, input, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { toast } from '@spartan-ng/brain/sonner';
import { HlmAlertImports } from '@spartan-ng/helm/alert';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { AuthService, authErrorMessage } from '../services/auth.service';

@Component({
  imports: [
    ReactiveFormsModule,
    RouterLink,
    HlmAlertImports,
    HlmButtonImports,
    HlmCardImports,
    HlmFieldImports,
    HlmInputImports,
    HlmSpinnerImports,
  ],
  template: `
    <section hlmCard class="mx-auto max-w-sm">
      <div hlmCardHeader>
        <h1 hlmCardTitle class="text-2xl">Log in</h1>
        <p hlmCardDescription>Log in to add and delete teams.</p>
      </div>

      <form hlmCardContent [formGroup]="form" (ngSubmit)="submit()" novalidate>
        <div hlmFieldGroup>
          @if (error(); as error) {
            <div hlmAlert variant="destructive">
              <p hlmAlertDescription>{{ error }}</p>
            </div>
          }

          <div hlmField>
            <label hlmFieldLabel for="email">E-mail</label>
            <input hlmInput id="email" type="email" autocomplete="email" formControlName="email" />
            <hlm-field-error validator="required">Enter your e-mail.</hlm-field-error>
            <hlm-field-error validator="email">Enter a valid e-mail address.</hlm-field-error>
          </div>

          <div hlmField>
            <label hlmFieldLabel for="password">Password</label>
            <input
              hlmInput
              id="password"
              type="password"
              autocomplete="current-password"
              formControlName="password"
            />
            <hlm-field-error validator="required">Enter your password.</hlm-field-error>
          </div>

          <button hlmBtn type="submit" class="w-full" [disabled]="form.invalid || busy()">
            @if (busy()) {
              <hlm-spinner />
            }
            Log in
          </button>
          <p class="text-center text-sm text-muted-foreground">
            No account yet? <a routerLink="/register" class="font-medium text-foreground underline">Sign up</a>
          </p>
        </div>
      </form>
    </section>
  `,
})
export default class Login {
  /** Where to go after logging in, set by the auth guard. */
  readonly returnUrl = input<string>('/teams');

  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly busy = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly form = new FormGroup({
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    password: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });

  protected async submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.busy.set(true);
    this.error.set(null);
    try {
      const { email, password } = this.form.getRawValue();
      await this.auth.login(email.trim(), password);
      toast.success('Welcome back!');
      this.router.navigateByUrl(this.returnUrl() || '/teams');
    } catch (e) {
      this.error.set(authErrorMessage(e));
    } finally {
      this.busy.set(false);
    }
  }
}
