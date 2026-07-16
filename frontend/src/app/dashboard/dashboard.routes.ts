import { Routes } from '@angular/router';

export const dashboardRoutes: Routes = [
  { path: '', redirectTo: 'overview', pathMatch: 'full' },
  { path: 'overview', loadComponent: () => import('./overview/overview.component').then(m => m.OverviewComponent) },
  { path: 'projects', loadComponent: () => import('./projects/projects.component').then(m => m.ProjectsComponent) },
  { path: 'skills', loadComponent: () => import('./skills/skills.component').then(m => m.SkillsComponent) },
  { path: 'experience', loadComponent: () => import('./experience/experience.component').then(m => m.ExperienceComponent) },
  { path: 'education', loadComponent: () => import('./education/education.component').then(m => m.EducationComponent) },
  { path: 'courses', loadComponent: () => import('./courses/courses.component').then(m => m.CoursesComponent) },
  { path: 'messages', loadComponent: () => import('./messages/messages.component').then(m => m.MessagesComponent) },
  { path: 'ai-assistant/:feature', loadComponent: () => import('./ai-assistant/ai-assistant.component').then(m => m.AiAssistantComponent) },
  { path: 'ai-assistant', redirectTo: 'ai-assistant/title-description', pathMatch: 'full' }
];
