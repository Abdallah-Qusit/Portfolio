import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { 
    path: '', 
    loadComponent: () => import('./public/home/home.component').then(m => m.HomeComponent) 
  },
  { 
    path: 'dashboard/login', 
    loadComponent: () => import('./dashboard/login/login.component').then(m => m.LoginComponent) 
  },
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () => import('./dashboard/layout/dashboard-layout.component').then(m => m.DashboardLayoutComponent),
    children: [
      { path: '', redirectTo: 'overview', pathMatch: 'full' },
      { path: 'overview', loadComponent: () => import('./dashboard/overview/overview.component').then(m => m.OverviewComponent) },
      { path: 'visitors', loadComponent: () => import('./dashboard/visitors/visitors.component').then(m => m.VisitorsComponent) },
      { path: 'projects', loadComponent: () => import('./dashboard/projects/projects.component').then(m => m.ProjectsComponent) },
      { path: 'skills', loadComponent: () => import('./dashboard/skills/skills.component').then(m => m.SkillsComponent) },
      { path: 'experience', loadComponent: () => import('./dashboard/experience/experience.component').then(m => m.ExperienceComponent) },
      { path: 'education', loadComponent: () => import('./dashboard/education/education.component').then(m => m.EducationComponent) },
      { path: 'courses', loadComponent: () => import('./dashboard/courses/courses.component').then(m => m.CoursesComponent) },
      { path: 'messages', loadComponent: () => import('./dashboard/messages/messages.component').then(m => m.MessagesComponent) },
      { path: 'ai-assistant/:feature', loadComponent: () => import('./dashboard/ai-assistant/ai-assistant.component').then(m => m.AiAssistantComponent) },
      { path: 'ai-assistant', redirectTo: 'ai-assistant/title-description', pathMatch: 'full' }
    ]
  },
  { 
    path: '**', 
    loadComponent: () => import('./public/not-found/not-found.component').then(m => m.NotFoundComponent),
  }
];
