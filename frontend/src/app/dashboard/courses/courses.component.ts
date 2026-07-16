import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DashboardService } from '../../core/services/dashboard.service';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-courses',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe, ConfirmDialogComponent],
  templateUrl: './courses.component.html',
  styleUrl: './courses.component.css'
})
export class CoursesComponent implements OnInit {
  private db = inject(DashboardService);
  
  courses = signal<any[]>([]);
  draggingId: string | null = null;
  isReordering = false;
  showForm = false;
  isSaving = false;
  editingId: string | null = null;
  
  // Confirm dialog state
  isConfirmOpen = false;
  itemToDeleteId: string | null = null;
  
  formData: any = {};
  skillsString = '';

  ngOnInit() { this.load(); }
  
  load() {
    this.db.getAll('courses').subscribe(res => {
      if(res.success) this.courses.set(res.data);
    });
  }

  formatDateForInput(dateStr: string) {
    if (!dateStr) return '';
    return new Date(dateStr).toISOString().substring(0, 10);
  }

  openForm() {
    this.editingId = null;
    this.formData = { order: 0 };
    this.skillsString = '';
    this.showForm = true;
  }

  editCourse(c: any) {
    this.editingId = c._id;
    this.formData = { ...c };
    this.formData.completionDate = this.formatDateForInput(c.completionDate);
    this.skillsString = c.skills ? c.skills.join(', ') : '';
    this.showForm = true;
  }

  closeForm() { this.showForm = false; }

  saveCourse() {
    this.isSaving = true;
    this.formData.skills = this.skillsString.split(',').map(s => s.trim()).filter(s => s);
    
    if (this.editingId) {
      this.db.update('courses', this.editingId, this.formData).subscribe({
        next: () => { this.isSaving = false; this.closeForm(); this.load(); },
        error: () => this.isSaving = false
      });
    } else {
      this.db.create('courses', this.formData).subscribe({
        next: () => { this.isSaving = false; this.closeForm(); this.load(); },
        error: () => this.isSaving = false
      });
    }
  }

  openDeleteConfirm(id: string) {
    this.itemToDeleteId = id;
    this.isConfirmOpen = true;
  }

  confirmDelete() {
    if (this.itemToDeleteId) {
      this.db.delete('courses', this.itemToDeleteId).subscribe(() => {
        this.load();
        this.isConfirmOpen = false;
        this.itemToDeleteId = null;
      });
    }
  }

  cancelDelete() {
    this.isConfirmOpen = false;
    this.itemToDeleteId = null;
  }

  onDragStart(event: DragEvent, id: string) {
    this.draggingId = id;
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', id);
    }
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
  }

  onDrop(event: DragEvent, targetId: string) {
    event.preventDefault();
    const sourceId = this.draggingId || event.dataTransfer?.getData('text/plain') || null;
    if (!sourceId || sourceId === targetId) return;

    const current = [...this.courses()];
    const sourceIndex = current.findIndex((item) => item._id === sourceId);
    const targetIndex = current.findIndex((item) => item._id === targetId);
    if (sourceIndex === -1 || targetIndex === -1) return;

    const [moved] = current.splice(sourceIndex, 1);
    current.splice(targetIndex, 0, moved);
    const newItems = current.map((item, index) => ({ ...item, order: index + 1 }));
    this.courses.set(newItems);
    this.persistOrder();
  }

  onDragEnd() { this.draggingId = null; }

  persistOrder() {
    const orderedIds = this.courses().map((item) => item._id);
    this.isReordering = true;
    this.db.reorder('courses', orderedIds).subscribe({
      next: (res) => {
        this.isReordering = false;
        if (res.success) this.courses.set(res.data);
      },
      error: () => {
        this.isReordering = false;
        this.load();
      }
    });
  }
}
