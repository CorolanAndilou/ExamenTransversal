import type { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'home',
    loadComponent: () => import('./home/home.page').then((m) => m.HomePage),
  },
  {
    path: 'nuevo',
    loadComponent: () => import('./pages/report-form/report-form.page').then((m) => m.ReportFormPage),
  },
  {
    path: 'reporte/:id',
    loadComponent: () => import('./pages/report-detail/report-detail.page').then((m) => m.ReportDetailPage),
  },
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },
];
