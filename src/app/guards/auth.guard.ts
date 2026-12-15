import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/** Lets only signed-in users open a route; everyone else is sent to the login page. */
export const authGuard: CanActivateFn = async (_route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  await authService.ready();
  if (authService.user()) return true;

  return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};
