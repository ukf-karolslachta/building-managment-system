import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const invalidUrlGuard: CanActivateFn = (_route, state) => {
  const router = inject(Router);

  return router.createUrlTree(['/not-found'], {
    queryParams: {
      attemptedUrl: state.url,
    },
  });
};
