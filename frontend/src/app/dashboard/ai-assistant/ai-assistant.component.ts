import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { DashboardService } from '../../core/services/dashboard.service';

interface AiFeature {
  key: string;
  title: string;
  description: string;
  note?: string;
  placeholder?: string;
  notes: string;
  canAddNotes: boolean;
}

@Component({
  selector: 'app-ai-assistant',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './ai-assistant.component.html',
  styleUrl: './ai-assistant.component.css'
})
export class AiAssistantComponent implements OnInit {
  private db = inject(DashboardService);
  private route = inject(ActivatedRoute);
  private cdr = inject(ChangeDetectorRef);

  features: AiFeature[] = [
    {
      key: 'title_description',
      title: 'Suggest Title & Description',
      description: 'Generate professional titles and descriptions.',
      note: 'Use this when you have a rough project, achievement, or role description.',
      placeholder: 'Built a portfolio dashboard with MEAN stack, analytics, and AI features...',
      notes: '',
      canAddNotes: true
    },
    {
      key: 'recommend_projects',
      title: 'Recommend Projects',
      description: 'Receive project ideas based on your portfolio.',
      note: 'The AI will inspect your stored skills, projects, and experience before suggesting ideas.',
      notes: '',
      canAddNotes: false
    },
    {
      key: 'recommend_skills',
      title: 'Recommend Skills',
      description: 'Discover which technologies to learn next.',
      note: 'This is useful for closing skill gaps and choosing your next learning path.',
      notes: '',
      canAddNotes: false
    },
    {
      key: 'recommend_courses',
      title: 'Recommend Courses',
      description: 'Find courses tailored to your current skills.',
      note: 'The response focuses on practical, portfolio-building learning options.',
      notes: '',
      canAddNotes: false
    },
    {
      key: 'improve_resume',
      title: 'Improve Resume',
      description: 'AI reviews your stored resume and suggests professional improvements.',
      note: 'This uses the profile, projects, skills, and uploaded CV path already saved in your account.',
      notes: '',
      canAddNotes: false
    }
  ];

  activeFeatureKey = '';
  activeFeature: AiFeature | null = null;
  results: Record<string, any> = {};
  loadingKey: string | null = null;
  error = '';

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const p = params.get('feature');
      if (p) {
        this.activeFeatureKey = p.replace(/-/g, '_');
        this.activeFeature = this.features.find(f => f.key === this.activeFeatureKey) || null;
      } else {
        this.activeFeature = null;
      }
      this.error = '';
      this.cdr.detectChanges();
    });
  }

  generate(feature: AiFeature) {
    this.loadingKey = feature.key;
    this.error = '';

    this.db.generateCareerContent(feature.key, feature.notes || '').subscribe({
      next: (res) => {
        this.loadingKey = null;
        if (res.success) {
          this.results[feature.key] = res.data;
        } else {
          this.error = res.message || 'Could not generate AI content.';
        }
      },
      error: () => {
        this.loadingKey = null;
        this.error = 'Failed to generate content. Ensure the Gemini API key and portfolio data are configured.';
      }
    });
  }
}
