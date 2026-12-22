import type { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'tabs',
    loadComponent: () => import('./pages/tabs/tabs.page').then((m) => m.TabsPage),
    children: [
      {
        path: 'home',
        loadComponent: () => import('./home/home.page').then((m) => m.HomePage),
      },
      {
        path: 'home/reporte/:id',
        loadComponent: () => import('./pages/report-detail/report-detail.page').then((m) => m.ReportDetailPage),
      },
      {
        path: 'home/editar/:id',
        loadComponent: () => import('./pages/report-form/report-form.page').then((m) => m.ReportFormPage),
      },
      {
        path: 'nuevo',
        loadComponent: () => import('./pages/report-form/report-form.page').then((m) => m.ReportFormPage),
      },
      {
        path: 'resumen',
        loadComponent: () => import('./pages/summary/summary.page').then((m) => m.SummaryPage),
      },
    ],
  },
  {
    path: '',
    redirectTo: 'tabs/home',
    pathMatch: 'full',
  },
];
