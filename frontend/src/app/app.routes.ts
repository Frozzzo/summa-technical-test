import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full',
  },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./features/dashboard/pages/dashboard.component').then(
        (m) => m.DashboardComponent
      ),
  },
  {
    path: 'projects',
    loadComponent: () =>
      import('./features/projects/pages/projects.component').then(
        (m) => m.ProjectsComponent
      ),
  },
  {
    path: 'board/:projectId',
    loadComponent: () =>
      import('./features/board/pages/board.component').then(
        (m) => m.BoardComponent
      ),
  },
  {
    path: '**',
    redirectTo: 'dashboard',
  },
];
