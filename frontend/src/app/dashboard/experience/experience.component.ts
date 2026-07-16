import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DashboardService } from '../../core/services/dashboard.service';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-experience',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe, ConfirmDialogComponent],
  templateUrl: './experience.component.html',
  styleUrl: './experience.component.css'
})
export class ExperienceComponent implements OnInit {
  private db = inject(DashboardService);
  
  experiences = signal<any[]>([]);
  draggingId: string | null = null;
  isReordering = false;
  showForm = false;
  isSaving = false;
  editingId: string | null = null;
  
  // Confirm dialog state
  isConfirmOpen = false;
  itemToDeleteId: string | null = null;
  
  formData: any = {};
  respString = '';

  ngOnInit() { this.load(); }
  
  load() {
    this.db.getAll('experience').subscribe(res => {
      if(res.success) this.experiences.set(res.data);
    });
  }

  formatDateForInput(dateStr: string) {
    if (!dateStr) return '';
    return new Date(dateStr).toISOString().substring(0, 10);
  }

  openForm() {
    this.editingId = null;
    this.formData = { current: false, order: 0 };
    this.respString = '';
    this.showForm = true;
  }

  editExperience(e: any) {
    this.editingId = e._id;
    this.formData = { ...e };
    this.formData.startDate = this.formatDateForInput(e.startDate);
    this.formData.endDate = this.formatDateForInput(e.endDate);
    this.respString = e.responsibilities ? e.responsibilities.join('\n') : '';
    this.showForm = true;
  }

  closeForm() { this.showForm = false; }

  saveExperience() {
    this.isSaving = true;
    this.formData.responsibilities = this.respString.split('\n').map(s => s.trim()).filter(s => s);
    
    if (this.editingId) {
      this.db.update('experience', this.editingId, this.formData).subscribe({
        next: () => { this.isSaving = false; this.closeForm(); this.load(); },
        error: () => this.isSaving = false
      });
    } else {
      this.db.create('experience', this.formData).subscribe({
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
      this.db.delete('experience', this.itemToDeleteId).subscribe(() => {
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

    const current = [...this.experiences()];
    const sourceIndex = current.findIndex((item) => item._id === sourceId);
    const targetIndex = current.findIndex((item) => item._id === targetId);
    if (sourceIndex === -1 || targetIndex === -1) return;

    const [moved] = current.splice(sourceIndex, 1);
    current.splice(targetIndex, 0, moved);
    const newItems = current.map((item, index) => ({ ...item, order: index + 1 }));
    this.experiences.set(newItems);
    this.persistOrder();
  }

  onDragEnd() { this.draggingId = null; }

  persistOrder() {
    const orderedIds = this.experiences().map((item) => item._id);
    this.isReordering = true;
    this.db.reorder('experience', orderedIds).subscribe({
      next: (res) => {
        this.isReordering = false;
        if (res.success) this.experiences.set(res.data);
      },
      error: () => {
        this.isReordering = false;
        this.load();
      }
    });
  }
}
