import { Routes } from '@angular/router';
import { RoutesEnum } from '@domain';
import { LayoutComponent } from '../layout/layout.component';
import { DATA_IOC } from '@infrastructure';

export const routes: Routes = [
  {
    path: '',
    component: LayoutComponent,
    providers: [...DATA_IOC],
    children: [
      {
        path: RoutesEnum.HOME,
        loadComponent: () => import('./home/home.component').then((m) => m.HomeComponent),
      },
      {
        path: RoutesEnum.PRODUCT_ACTION,
        loadComponent: () =>
          import('./product-action/product-action.component').then((m) => m.ProductActionComponent),
      },
      {
        path: `${RoutesEnum.PRODUCT_ACTION}/:id`,
        loadComponent: () =>
          import('./product-action/product-action.component').then((m) => m.ProductActionComponent),
      },
      {
        path: '**',
        pathMatch: 'full',
        redirectTo: RoutesEnum.HOME,
      },
    ],
  },
];
