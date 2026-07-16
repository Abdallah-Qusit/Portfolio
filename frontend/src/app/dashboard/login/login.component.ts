import {
  Component,
  inject,
  signal,
  AfterViewInit,
  CUSTOM_ELEMENTS_SCHEMA
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class LoginComponent implements AfterViewInit {

  private auth = inject(AuthService);
  private router = inject(Router);

  credentials = {
    email: '',
    password: ''
  };

  error = '';

  isLoading = false;

  isSplineReady = signal(false);

  viewer!: any;

  ngAfterViewInit() {

    this.loadSplineViewer();

  }

  private loadSplineViewer() {

    if (customElements.get('spline-viewer')) {

      this.isSplineReady.set(true);

      setTimeout(() => {

        this.viewer = document.querySelector('spline-viewer');

      });

      return;

    }

    const script = document.createElement('script');

    script.type = 'module';

    script.src =
      'https://unpkg.com/@splinetool/viewer@1.12.98/build/spline-viewer.js';

    script.onload = () => {
      this.isSplineReady.set(true);

      setTimeout(() => {
        const viewer = document.querySelector('spline-viewer') as any;
        viewer?.shadowRoot.querySelector('#logo')?.remove();
      }, 10);
    };

    document.body.appendChild(script);

  }

  login() {

    this.isLoading = true;

    this.error = '';

    this.auth.login(this.credentials).subscribe({

      next: (res) => {

        if (res.success) {

          this.auth.setToken(res.token);

          this.router.navigate(['/dashboard']);

        }

      },

      error: (err) => {

        this.error = err.error?.message || 'Login failed';

        this.isLoading = false;

      }

    });

  }

}