import { Component, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <nav [class.scrolled]="isScrolled">
      <div class="container nav-content">
        <a href="#" class="logo">Portfolio<span class="dot">.</span></a>
        
        <div class="nav-links" [class.active]="isMobileMenuOpen">
          <a href="#about" (click)="scrollTo('about')">About</a>
          <a href="#projects" (click)="scrollTo('projects')">Projects</a>
          <a href="#experience" (click)="scrollTo('experience')">Experience</a>
          <a href="#skills" (click)="scrollTo('skills')">Skills</a>
            <a href="#contact" (click)="scrollTo('contact')">Contact</a>
        </div>
        
        <button class="hamburger" (click)="toggleMobileMenu()">
          <span></span><span></span><span></span>
        </button>
      </div>
    </nav>
  `,
  styles: [`
    nav {
      pointer-events: none;
      position: fixed;
      top: 0; left: 0; right: 0;
      height: 80px;
      z-index: 1000;
      transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
      background: transparent;
    }
    nav.scrolled {
      background: rgba(5, 5, 5, 0.88);
      backdrop-filter: blur(16px) saturate(1.4);
      -webkit-backdrop-filter: blur(16px) saturate(1.4);
      box-shadow: 0 1px 0 rgba(255, 255, 255, 0.04);
      height: 70px;
    }
    .nav-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
      height: 100%;
    }
    .logo {
    pointer-events: auto; 
      font-family: var(--font-heading);
      font-size: 1.5rem;
      font-weight: 700;
      color: var(--text-primary);
      letter-spacing: -0.02em;
    }
    .dot { color: var(--accent); }
    .nav-links {
      display: flex;
      gap: 2rem;
    }
    .nav-links a {
    pointer-events: auto;
      font-weight: 500;
      color: var(--text-secondary);
      transition: color 0.3s ease;
      position: relative;
      font-size: 0.9rem;
      letter-spacing: 0.01em;
    }
    .nav-links a:hover {
    pointer-events: auto;
      color: var(--text-primary);
    }
    .nav-links a::after {
    pointer-events: auto;
      content: '';
      position: absolute;
      bottom: -4px; left: 0;
      width: 0; height: 2px;
      background: var(--accent);
      transition: width 0.3s ease;
      border-radius: 1px;
    }
    .nav-links a:hover::after { width: 100%; }
    .hamburger {
    pointer-events: auto;
      display: none;
      background: none; border: none;
      cursor: pointer;
      flex-direction: column; gap: 5px;
      padding: 0.5rem;
    }
    .hamburger span {
      display: block; width: 22px; height: 2px;
      background: var(--text-primary);
      transition: all 0.3s;
      border-radius: 1px;
    }
    @media (max-width: 768px) {
      .hamburger { display: flex; }
      .nav-links {
        position: absolute; top: 100%; left: 0; right: 0;
        background: rgba(8, 8, 10, 0.95);
        backdrop-filter: blur(20px);
        -webkit-backdrop-filter: blur(20px);
        flex-direction: column; align-items: center;
        padding: 2rem 0; gap: 1.5rem;
        border-bottom: 1px solid var(--border-color);
        clip-path: polygon(0 0, 100% 0, 100% 0, 0 0);
        transition: clip-path 0.4s cubic-bezier(0.4, 0, 0.2, 1);
      }
      .nav-links.active {
        clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%);
      }
    }
  `]
})
export class NavbarComponent {
  isScrolled = false;
  isMobileMenuOpen = false;

  @HostListener('window:scroll')
  onWindowScroll() {
    this.isScrolled = window.scrollY > 50;
  }

  toggleMobileMenu() {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
  }

  scrollTo(id: string) {
    this.isMobileMenuOpen = false;
    const element = document.getElementById(id);
    if (element) {
      const y = element.getBoundingClientRect().top + window.scrollY - 70;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  }
}
