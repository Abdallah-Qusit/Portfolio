import { Component, OnInit, OnDestroy, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { DashboardService } from '../../core/services/dashboard.service';
import { catchError } from 'rxjs/operators';
import { of, interval, Subscription } from 'rxjs';

@Component({
  selector: 'app-visitors',
  standalone: true,
  imports: [CommonModule, DatePipe],
  templateUrl: './visitors.component.html',
  styleUrl: './visitors.component.css'
})
export class VisitorsComponent implements OnInit, OnDestroy {

  private dashboardService = inject(DashboardService);
  private pollSub?: Subscription;

  recentVisitors = signal<any[]>([]);
  countries = signal<any[]>([]);
  overview = signal<any>({});

  isLoading = signal(true);
  error = signal('');

  ngOnInit(): void {
    this.loadData();
    // Refresh every 15s so new visitors show up without a manual reload
    this.pollSub = interval(15000).subscribe(() => this.loadData(false));
  }

  ngOnDestroy(): void {
    this.pollSub?.unsubscribe();
  }

  loadData(showLoader: boolean = true): void {
    if (showLoader) {
      this.isLoading.set(true);
    }
    this.error.set('');

    this.dashboardService.getOverview().pipe(
      catchError(err => {
        console.error(err);
        return of({ data: {} });
      })
    ).subscribe(res => {
      this.overview.set(res?.data || {});
    });

    this.dashboardService.getRecentVisitors().pipe(
      catchError(err => {
        console.error(err);
        this.error.set('Failed to load visitor data. Check console for details.');
        return of({ data: [] });
      })
    ).subscribe(res => {
      this.recentVisitors.set(res?.data || []);
      this.isLoading.set(false);
    });

    this.dashboardService.getCountries().pipe(
      catchError(err => {
        console.error(err);
        return of({ data: [] });
      })
    ).subscribe(res => {
      this.countries.set(res?.data || []);
    });
  }
  getUserAgentInfo(ua: string) {
  if (!ua) {
    return {
      browser: 'Unknown',
      os: 'Unknown',
      device: 'Desktop'
    };
  }

  let browser = 'Unknown';
  let os = 'Unknown';
  let device = /Mobile|Android|iPhone/i.test(ua)
    ? 'Mobile'
    : 'Desktop';

  // Browser
  if (ua.includes('Edg/'))
    browser = 'Edge';
  else if (ua.includes('Chrome/'))
    browser = 'Chrome';
  else if (ua.includes('Firefox/'))
    browser = 'Firefox';
  else if (ua.includes('Safari/') && !ua.includes('Chrome'))
    browser = 'Safari';

  // OS
  if (ua.includes('Windows'))
    os = 'Windows';
  else if (ua.includes('Mac'))
    os = 'macOS';
  else if (ua.includes('Linux'))
    os = 'Linux';
  else if (ua.includes('Android'))
    os = 'Android';
  else if (ua.includes('iPhone'))
    os = 'iOS';

  return { browser, os, device };
}
}