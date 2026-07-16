import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-dashboard-layout',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard-layout.component.html',
  styleUrl: './dashboard-layout.component.css'
})
export class DashboardLayoutComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  
  isMobileOpen = false;

  toggleMobile() { this.isMobileOpen = !this.isMobileOpen; }
  
  logout() {
    this.auth.logout();
    this.router.navigate(['/dashboard/login']);
  }
}
