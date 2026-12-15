import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', title: 'FootballTeams', loadComponent: () => import('./pages/home') },
  { path: 'teams', title: 'Teams · FootballTeams', loadComponent: () => import('./pages/team-list') },
  {
    path: 'teams/new',
    title: 'Add team · FootballTeams',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/team-form'),
  },
  { path: 'teams/:id', title: 'Team · FootballTeams', loadComponent: () => import('./pages/team-detail') },
  { path: 'login', title: 'Log in · FootballTeams', loadComponent: () => import('./pages/login') },
  { path: 'register', title: 'Sign up · FootballTeams', loadComponent: () => import('./pages/register') },
  { path: 'about', title: 'About · FootballTeams', loadComponent: () => import('./pages/about') },
  { path: '**', title: 'Not found · FootballTeams', loadComponent: () => import('./pages/not-found') },
];
