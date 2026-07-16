import { Component, ElementRef, HostListener, Input, ViewChild, OnDestroy, OnInit, signal, inject, AfterViewInit, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { FooterComponent } from '../../shared/components/footer/footer.component';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, NavbarComponent, FooterComponent],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class HomeComponent implements OnInit, AfterViewInit, OnDestroy {
  private api = inject(ApiService);

  profile = signal<any>({});
  projects = signal<any[]>([]);
  experiences = signal<any[]>([]);
  skills = signal<any[]>([]);
  educations = signal<any[]>([]);
  courses = signal<any[]>([]);
  isSplineReady = signal(false);

  contactForm = { name: '', email: '', subject: '', body: '' };
  isSubmitting = false;
  submitSuccess = false;

  private onWindowFocus = () => this.loadData();

  // #coursesSection now sits on .scroll-wrapper (not .courses-card) —
  // pinning the actual grid item caused GSAP's auto-generated pin-spacer
  // to replace it as the grid child, dropping the grid-area:courses
  // placement entirely. Pinning an inner wrapper leaves the grid item
  // itself untouched.
  @ViewChild('coursesSection')
  coursesSection!: ElementRef<HTMLElement>;

  @ViewChild('scrollTrack')
  scrollTrack!: ElementRef<HTMLElement>;

  @ViewChild('progressFill')
  progressFill!: ElementRef<HTMLElement>;

  private coursesScrollTrigger: ScrollTrigger | null = null;
  private dataLoaded = false;
  private viewInitialized = false;
  emailCopied = signal(false);

  ngOnInit() {
    this.loadData();
    window.addEventListener('focus', this.onWindowFocus);
  }

  ngOnDestroy() {
    window.removeEventListener('focus', this.onWindowFocus);
    this.coursesScrollTrigger?.kill();
  }

  private checkAndInitScroll() {
    if (this.dataLoaded && this.viewInitialized) {
      setTimeout(() => {
        this.initCoursesScroll();
      }, 100);
    }
  }

  private loadData() {
    this.api.getProfile().subscribe((res: any) => {
      if (res.success) this.profile.set(res.data);
    });
    this.api.getProjects().subscribe((res: any) => {
      if (res.success) this.projects.set(res.data);
    });
    this.api.getExperience().subscribe((res: any) => {
      if (res.success) this.experiences.set(res.data);
    });
    this.api.getSkills().subscribe((res: any) => {
      if (res.success) this.skills.set(res.data);
    });
    this.api.getEducation().subscribe((res: any) => {
      if (res.success && res.data) {
        this.educations.set([res.data]);
      } else {
        this.educations.set([]);
      }
      setTimeout(() => ScrollTrigger.refresh(), 100);
    });
    this.api.getCourses().subscribe((res: any) => {
      if (res.success) {
        this.courses.set(res.data);
        this.dataLoaded = true;
        this.checkAndInitScroll();
      }
    });
  }

  ngAfterViewInit() {
    gsap.registerPlugin(ScrollTrigger);
    this.viewInitialized = true;
    this.checkAndInitScroll();

    setTimeout(() => this.loadSplineViewer(), 250);

    setTimeout(() => {
      // Hero
      gsap.from('.hero-greeting, .hero-name, .hero-title, .hero-bio, .hero-cta, .work-status', {
        y: 40, opacity: 0, duration: 0.8, stagger: 0.15, ease: 'power3.out'
      });

      // Titles
      gsap.utils.toArray('.section-title').forEach((title: any) => {
        gsap.from(title, {
          scrollTrigger: { trigger: title, start: 'top 85%' },
          y: 30, opacity: 0, duration: 0.6, ease: 'power2.out'
        });
      });

      gsap.from('.project-card', {
        scrollTrigger: { trigger: '.projects-section', start: 'top 75%' },
        y: 40, opacity: 0, duration: 0.6, stagger: 0.15, ease: 'power2.out'
      });

      gsap.from('.timeline-item', {
        scrollTrigger: { trigger: '.experience-section', start: 'top 75%' },
        x: -40, opacity: 0, duration: 0.6, stagger: 0.2, ease: 'power2.out'
      });

      // Bento cards fade/rise in on scroll
      gsap.from('.bento-card', {
        scrollTrigger: { trigger: '.bento-section', start: 'top 75%' },
        y: 30, opacity: 0, duration: 0.6, stagger: 0.08, ease: 'power2.out',
        clearProps: 'transform,opacity'
      });
    }, 500); // Give time for rendering
  }

  private initCoursesScroll() {
    const track = this.scrollTrack?.nativeElement;
    const wrapper = this.coursesSection?.nativeElement;
    const progressFill = this.progressFill?.nativeElement;
    if (!track || !wrapper) return;

    this.coursesScrollTrigger?.kill();
    this.coursesScrollTrigger = null;

    const distance = track.scrollWidth - wrapper.clientWidth;
    if (distance <= 0) return;

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: wrapper,
        pin: '.bento-section', // Pin the entire Bento showcase section
        start: 'top center', // Pin when the courses track top reaches the center of the viewport
        end: () => '+=' + distance,
        scrub: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
      }
    });

    tl.to(track, {
      x: -distance,
      ease: 'none'
    }, 0);

    if (progressFill) {
      tl.fromTo(progressFill, {
        scaleX: 0
      }, {
        scaleX: 1,
        ease: 'none',
        transformOrigin: 'left center'
      }, 0);
    }

    this.coursesScrollTrigger = tl.scrollTrigger as ScrollTrigger;
  }

  private loadSplineViewer() {
    if (customElements.get('spline-viewer')) {
      this.isSplineReady.set(true);
      return;
    }

    const existingScript = document.getElementById('spline-viewer-script') as HTMLScriptElement | null;
    if (existingScript) {
      this.isSplineReady.set(true);
      return;
    }

    const script = document.createElement('script');
    script.id = 'spline-viewer-script';
    script.type = 'module';
    script.src = 'https://unpkg.com/@splinetool/viewer@1.12.98/build/spline-viewer.js';

    script.onload = () => {
      this.isSplineReady.set(true);

      setTimeout(() => {
        const viewer = document.querySelector('spline-viewer') as any;
        viewer?.shadowRoot?.querySelector('#logo')?.remove();
      }, 10);
    };
    document.head.appendChild(script);
  }

  downloadCV() {
    this.api.downloadCV().subscribe({
      next: (blob: Blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'resume.pdf';
        a.click();
        window.URL.revokeObjectURL(url);
      },
      error: () => alert('CV not available at the moment.')
    });
  }

  submitContact() {
    this.isSubmitting = true;
    this.api.sendContact(this.contactForm).subscribe({
      next: () => {
        this.submitSuccess = true;
        this.isSubmitting = false;
        this.contactForm = { name: '', email: '', subject: '', body: '' };
        setTimeout(() => this.submitSuccess = false, 5000);
      },
      error: () => {
        this.isSubmitting = false;
        alert('Failed to send message. Please try again.');
      }
    });
  }

  copyEmail() {
    const email = this.profile()?.email;
    if (email) {
      navigator.clipboard.writeText(email).then(() => {
        this.emailCopied.set(true);
        setTimeout(() => this.emailCopied.set(false), 2000);
      });
    }
  }

  getGitHubHandle(): string {
    const url = this.profile()?.socialLinks?.github || '';
    if (!url) return '';
    const parts = url.split('/');
    const handle = parts[parts.length - 1] || parts[parts.length - 2] || 'github';
    return handle.startsWith('@') ? handle : '@' + handle;
  }

  getLinkedInHandle(): string {
    const url = this.profile()?.socialLinks?.linkedin || '';
    if (!url) return '';
    const parts = url.split('/');
    return parts[parts.length - 1] || parts[parts.length - 2] || 'linkedin';
  }

  getSkillsByCategory(category: string) {
    return this.skills().filter(s => s.category === category);
  }

  /** Flat skill-name list, duplicated x2, for the seamless marquee loop */
  get marqueeSkills() {
    const flat = this.skills();
    return [...flat, ...flat];
  }

  /**
   * Reversed copy for the third marquee row. Uses [...array].reverse()
   * instead of array.reverse() — the in-place version mutates the same
   * array reference on every change-detection check, flipping order
   * back and forth each cycle instead of producing a stable list.
   */
  get marqueeSkillsReversed() {
    return [...this.marqueeSkills].reverse();
  }
}