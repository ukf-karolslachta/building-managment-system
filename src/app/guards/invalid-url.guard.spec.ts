import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  provideRouter,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { invalidUrlGuard } from './invalid-url.guard';

describe('invalidUrlGuard', () => {
  it('redirects invalid URLs to the not-found screen', () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([])],
    });

    const router = TestBed.inject(Router);
    const result = TestBed.runInInjectionContext(() =>
      invalidUrlGuard(
        {} as ActivatedRouteSnapshot,
        { url: '/missing/path' } as RouterStateSnapshot,
      ),
    );

    expect(result).toBeInstanceOf(UrlTree);
    expect(router.serializeUrl(result as UrlTree)).toBe(
      '/not-found?attemptedUrl=%2Fmissing%2Fpath',
    );
  });
});
