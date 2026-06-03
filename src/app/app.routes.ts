import { Routes } from '@angular/router';
import { invalidUrlGuard } from './guards/invalid-url.guard';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'interface',
  },
  {
    path: 'interface',
    loadChildren: () =>
      import('./modules/interface/interface.route').then((m) => m.INTERFACE_ROUTES),
  },
  {
    path: 'not-found',
    loadChildren: () =>
      import('./modules/not-found/not-found.route').then((m) => m.NOT_FOUND_ROUTES),
  },
  {
    path: '**',
    canActivate: [invalidUrlGuard],
    loadComponent: () =>
      import('./modules/not-found/not-found.component').then((m) => m.NotFoundComponent),
  },
];
