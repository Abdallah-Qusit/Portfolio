import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, CUSTOM_ELEMENTS_SCHEMA, signal } from '@angular/core';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [CommonModule], 
  templateUrl: './not-found.component.html',
  styleUrls: ['./not-found.component.css'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class NotFoundComponent implements AfterViewInit {

  isSplineReady = signal(false);

  ngAfterViewInit() {
    this.loadSplineViewer();
  }

  private loadSplineViewer() {

    if (customElements.get('spline-viewer')) {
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
        viewer?.shadowRoot.querySelector('#logo')?.remove();
      }, 10);
    };

    document.head.appendChild(script);
  }

  private removeSplineLogo() {

    const viewer = document.querySelector('spline-viewer') as any;

    viewer?.shadowRoot
      ?.querySelector('#logo')
      ?.remove();

  }

}