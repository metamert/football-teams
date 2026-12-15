import { Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { toast } from '@spartan-ng/brain/sonner';
import { HlmAlertImports } from '@spartan-ng/helm/alert';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { AuthService, authErrorMessage } from '../services/auth.service';

/** The "repeat password" field must match the password field. */
function sameAsPassword(control: AbstractControl): ValidationErrors | null {
  const password = control.parent?.get('password')?.value;
  return control.value && control.value !== password ? { mismatch: true } : null;
}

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
        <h1 hlmCardTitle class="text-2xl">Create an account</h1>
        <p hlmCardDescription>With an account you can add and delete teams.</p>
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
              autocomplete="new-password"
              formControlName="password"
            />
            <p hlmFieldDescription>At least 6 characters.</p>
            <hlm-field-error validator="required">Choose a password.</hlm-field-error>
            <hlm-field-error validator="minlength">The password must be at least 6 characters.</hlm-field-error>
          </div>

          <div hlmField>
            <label hlmFieldLabel for="confirm">Repeat password</label>
            <input
              hlmInput
              id="confirm"
              type="password"
              autocomplete="new-password"
              formControlName="confirm"
            />
            <hlm-field-error validator="required">Repeat the password.</hlm-field-error>
            <hlm-field-error validator="mismatch">The passwords do not match.</hlm-field-error>
          </div>

          <button hlmBtn type="submit" class="w-full" [disabled]="form.invalid || busy()">
            @if (busy()) {
              <hlm-spinner />
            }
            Sign up
          </button>
          <p class="text-center text-sm text-muted-foreground">
            Already have an account? <a routerLink="/login" class="font-medium text-foreground underline">Log in</a>
          </p>
        </div>
      </form>
    </section>
  `,
})
export default class Register {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly busy = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly form = new FormGroup({
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(6)],
    }),
    confirm: new FormControl('', { nonNullable: true, validators: [Validators.required, sameAsPassword] }),
  });

  constructor() {
    // Check the repeat field again whenever the password changes.
    this.form.controls.password.valueChanges.subscribe(() =>
      this.form.controls.confirm.updateValueAndValidity({ emitEvent: false }),
    );
  }

  protected async submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.busy.set(true);
    this.error.set(null);
    try {
      const { email, password } = this.form.getRawValue();
      await this.auth.register(email.trim(), password);
      toast.success('Your account is ready. You are now logged in.');
      this.router.navigate(['/teams']);
    } catch (e) {
      this.error.set(authErrorMessage(e));
    } finally {
      this.busy.set(false);
    }
  }
}
