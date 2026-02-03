import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../../services/auth';

export const adminGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (!auth.isLoggedIn()) {
    router.navigate(['/sign-in'], { queryParams: { redirectTo: state.url } });
    return false;
  }

  if (auth.isAdmin()) return true;

  router.navigateByUrl('/');
  return false;
};
