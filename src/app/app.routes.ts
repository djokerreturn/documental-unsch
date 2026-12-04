import { Routes } from '@angular/router';
import { MainLayout } from './layout/main-layout/main-layout';

export const routes: Routes = [
  {
    path: '',
    component: MainLayout,
    children: [
      {
        path: '',
        redirectTo: 'documents',
        pathMatch: 'full'
      },
      {
        path: 'ver-documento/:number',
        loadComponent: () =>
          import('./pages/document-view/document-view').then((m) => m.DocumentView),
      },
      {
        path: 'documents',
        loadComponent: () =>
          import('./pages/welcome/welcome').then(
            m => m.Welcome
          ),
      },
      {
        path: 'verificar-documento/:number',
        loadComponent: () =>
          import('./pages/search-document/search-document').then((m) => m.SearchDocument),
      },
      {
        path: 'verificar-documento',
        loadComponent: () =>
          import('./pages/search-document/search-document').then((m) => m.SearchDocument),
      },
      {
        path: '**',
        loadComponent: () =>
          import('./pages/not-found/not-found').then((m) => m.NotFound),
      },
    ]
  },
];
