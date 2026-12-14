import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadChildren: () => import('./presentation/pages/pages.routes').then((m) => m.routes),
  },
];
