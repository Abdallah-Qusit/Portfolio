import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DashboardService } from '../../core/services/dashboard.service';

@Component({
  selector: 'app-education',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './education.component.html',
  styleUrl: './education.component.css'
})
export class EducationComponent implements OnInit {

  private db = inject(DashboardService);
  private cdr = inject(ChangeDetectorRef);

  loading = true;
  error = '';
  isSaving = false;
  showSuccess = false;

  formData = {
    _id: '',
    institution: '',
    degree: '',
    field: '',
    grade: '',
    startDate: '',
    endDate: '',
    current: false,
    description: ''
  };

  ngOnInit(): void {
    this.load();
  }

  formatDateForInput(date: string): string {
    if (!date) return '';
    return new Date(date).toISOString().split('T')[0];
  }

  load(): void {

    this.loading = true;
    this.error = '';

    this.db.getAll('education').subscribe({

      next: (res) => {

        console.log(res);

        this.loading = false;

        if (res.success && res.data) {

          Object.assign(this.formData, {
            ...res.data,
            startDate: this.formatDateForInput(res.data.startDate),
            endDate: res.data.endDate
              ? this.formatDateForInput(res.data.endDate)
              : ''
          });

        } else {

          Object.assign(this.formData, {
            _id: '',
            institution: '',
            degree: '',
            field: '',
            grade: '',
            startDate: '',
            endDate: '',
            current: false,
            description: ''
          });

        }

        this.cdr.markForCheck();

      },

      error: (err) => {

        console.error(err);

        this.loading = false;
        this.error = 'Failed to load education details.';

        this.cdr.markForCheck();

      }

    });

  }

  saveEducation(): void {

    this.isSaving = true;
    this.showSuccess = false;

    this.db.updateEducation(this.formData).subscribe({

      next: (res) => {

        this.isSaving = false;

        if (res.success) {

          this.showSuccess = true;

          setTimeout(() => {

            this.showSuccess = false;

          }, 3000);

        }

      },

      error: () => {

        this.isSaving = false;

      }

    });

  }

}