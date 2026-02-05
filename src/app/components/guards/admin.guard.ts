import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../../services/auth';
import { map, take } from 'rxjs/operators';

export const adminGuard: CanActivateFn = (route, state) => {
  const platformId = inject(PLATFORM_ID);
  const auth = inject(AuthService);
  const router = inject(Router);

  if (!isPlatformBrowser(platformId)) {
    return true;
  }

  return auth.currentUser$.pipe(
    take(1),
    map(user => {
      if (!user) {
        router.navigate(['/signIn'], { queryParams: { redirectTo: state.url } });
        return false;
      }

      if (user.role === 'ADMIN') {
        return true;
      }

      router.navigateByUrl('/');
      return false;
    })
  );
};