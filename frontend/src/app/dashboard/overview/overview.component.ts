import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { DashboardService } from '../../core/services/dashboard.service';

@Component({
  selector: 'app-overview',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule
  ],
  templateUrl: './overview.component.html',
  styleUrl: './overview.component.css'
})
export class OverviewComponent implements OnInit {

  private db = inject(DashboardService);
  private fb = inject(FormBuilder);

  // ======================
  // Signals
  // ======================

  loading = signal(true);
  profileLoading = signal(true);

  error = signal('');

  stats = signal<any>(null);
  profile = signal<any>(null);

  toggleSaving = signal(false);
  isSaving = signal(false);

  showSuccess = signal(false);

  avatarSuccess = signal(false);
  cvSuccess = signal(false);

  // ======================
  // Form
  // ======================

  profileForm = this.fb.group({

    name: ['', Validators.required],

    title: [''],

    email: [{ value: '', disabled: true }],

    location: [''],

    bio: [''],

    github: [''],

    linkedin: ['']

  });

  // ======================
  // Init
  // ======================

  ngOnInit(): void {

    this.loadStats();

    this.loadProfile();

  }

  // ======================
  // Statistics
  // ======================

  loadStats(): void {

    this.loading.set(true);

    this.db.getOverview().subscribe({

      next: (res) => {

        this.loading.set(false);

        if (res.success) {

          this.stats.set(res.data);

        }

      },

      error: () => {

        this.loading.set(false);

      }

    });

  }

  // ======================
  // Profile
  // ======================

  loadProfile(): void {

    this.profileLoading.set(true);

    this.db.getAll('profile').subscribe({

      next: (res) => {

        this.profileLoading.set(false);

        if (!res.success) return;

        this.profile.set(res.data);

        this.profileForm.patchValue({

          name: res.data.name,

          title: res.data.title,

          email: res.data.email,

          location: res.data.location,

          bio: res.data.bio,

          github: res.data.socialLinks?.github ?? '',

          linkedin: res.data.socialLinks?.linkedin ?? ''

        });

      },

      error: () => {

        this.profileLoading.set(false);

        this.error.set('Could not load profile data.');

      }

    });

  }

  // ======================
  // Save Profile
  // ======================

  saveProfile(): void {

    if (this.profileForm.invalid) return;

    this.isSaving.set(true);

    const value = this.profileForm.getRawValue();

    this.db.updateProfile({

      name: value.name,

      title: value.title,

      bio: value.bio,

      location: value.location,

      socialLinks: {

        github: value.github,

        linkedin: value.linkedin

      }

    }).subscribe({

      next: (res) => {

        this.isSaving.set(false);

        if (!res.success) return;

        this.profile.set(res.data);

        this.showSuccess.set(true);

        setTimeout(() => {

          this.showSuccess.set(false);

        }, 3000);

      },

      error: () => {

        this.isSaving.set(false);

      }

    });

  }

  // ======================
  // Open To Work
  // ======================

  toggleOpenToWork(): void {

    const profile = this.profile();

    if (!profile) return;

    if (this.toggleSaving()) return;

    this.toggleSaving.set(true);

    this.db.updateProfile({

      openToWork: !profile.openToWork

    }).subscribe({

      next: (res) => {

        this.toggleSaving.set(false);

        if (res.success) {

          this.profile.set(res.data);

        }

      },

      error: () => {

        this.toggleSaving.set(false);

      }

    });

  }

  // ======================
  // Avatar
  // ======================

  uploadAvatar(event: Event): void {

    const input = event.target as HTMLInputElement;

    if (!input.files?.length) return;

    const formData = new FormData();

    formData.append('avatar', input.files[0]);

    this.db.uploadAvatar(formData).subscribe({

      next: (res) => {

        if (!res.success) return;

        this.profile.update(profile => ({

          ...profile,

          avatar: res.data.avatar

        }));

        this.avatarSuccess.set(true);

        setTimeout(() => {

          this.avatarSuccess.set(false);

        }, 3000);

      }

    });

  }

  // ======================
  // CV
  // ======================

  uploadCV(event: Event): void {

    const input = event.target as HTMLInputElement;

    if (!input.files?.length) return;

    const formData = new FormData();

    formData.append('cv', input.files[0]);

    this.db.uploadCV(formData).subscribe({

      next: (res) => {

        if (!res.success) return;

        this.profile.update(profile => ({

          ...profile,

          cvPath: res.data.cvPath

        }));

        this.cvSuccess.set(true);

        setTimeout(() => {

          this.cvSuccess.set(false);

        }, 3000);

      }

    });

  }

}