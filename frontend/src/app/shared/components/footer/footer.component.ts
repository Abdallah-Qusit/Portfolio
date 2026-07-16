import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterModule],
  template: `
    <footer>
      <div class="container footer-content">
        <div class="footer-info">
          <h3>Portfolio<span class="dot">.</span></h3>
          <p>Building digital experiences with passion and precision.</p>
        </div>
        <div class="footer-links">
          <a routerLink="/dashboard/login" class="admin-link">Admin Access</a>
        </div>
      </div>
      <div class="footer-bottom">
        <p>&copy; {{year}} All rights reserved.</p>
      </div>
    </footer>
  `,
  styles: [`
    footer {
      background: var(--bg-secondary);
      padding: 60px 0 20px;
      border-top: 2px solid var(--border-color);
      border-radius: 100px 100px 0 0;
    }
    .footer-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 40px;
    }
    h3 {
      font-size: 1.5rem;
      margin-bottom: 0.5rem;
      letter-spacing: -0.02em;
    }
    p {
      color: var(--text-secondary);
    }
    .dot { color: var(--accent); }
    .admin-link {
      font-size: 0.88rem;
      color: var(--text-secondary);
      transition: color 0.3s;
      font-weight: 500;
    }
    .admin-link:hover { color: var(--accent); }
    .footer-bottom {
      text-align: center;
      padding-top: 20px;
      border-top: 1px solid var(--border-color);
      color: var(--text-secondary);
      font-size: 0.85rem;
    }
    @media (max-width: 768px) {
      .footer-content { flex-direction: column; text-align: center; gap: 2rem; }
    }
  `]
})
export class FooterComponent {
  year = new Date().getFullYear();
}
