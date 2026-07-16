import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DashboardService } from '../../core/services/dashboard.service';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-skills',
  standalone: true,
  imports: [CommonModule, FormsModule, ConfirmDialogComponent],
  templateUrl: './skills.component.html',
  styleUrl: './skills.component.css'
})
export class SkillsComponent implements OnInit {
  private db = inject(DashboardService);
  
  skills = signal<any[]>([]);
  draggingId: string | null = null;
  isReordering = false;
  showForm = false;
  isSaving = false;
  editingId: string | null = null;
  formData: any = {};

  // Confirm dialog state
  isConfirmOpen = false;
  itemToDeleteId: string | null = null;

  ngOnInit() { this.load(); }
  
  load() {
    this.db.getAll('skills').subscribe(res => {
      if(res.success) this.skills.set(res.data);
    });
  }

  openForm() {
    this.editingId = null;
    this.formData = { proficiency: 50, category: 'Frontend', order: 0 };
    this.showForm = true;
  }

  editSkill(s: any) {
    this.editingId = s._id;
    this.formData = { ...s };
    this.showForm = true;
  }

  closeForm() { this.showForm = false; }

  saveSkill() {
    this.isSaving = true;
    if (this.editingId) {
      this.db.update('skills', this.editingId, this.formData).subscribe({
        next: () => { this.isSaving = false; this.closeForm(); this.load(); },
        error: () => this.isSaving = false
      });
    } else {
      this.db.create('skills', this.formData).subscribe({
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
      this.db.delete('skills', this.itemToDeleteId).subscribe(() => {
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

    const current = [...this.skills()];
    const sourceIndex = current.findIndex((item) => item._id === sourceId);
    const targetIndex = current.findIndex((item) => item._id === targetId);
    if (sourceIndex === -1 || targetIndex === -1) return;

    const [moved] = current.splice(sourceIndex, 1);
    current.splice(targetIndex, 0, moved);
    const newItems = current.map((item, index) => ({ ...item, order: index + 1 }));
    this.skills.set(newItems);
    this.persistOrder();
  }

  onDragEnd() { this.draggingId = null; }

  persistOrder() {
    const orderedIds = this.skills().map((item) => item._id);
    this.isReordering = true;
    this.db.reorder('skills', orderedIds).subscribe({
      next: (res) => {
        this.isReordering = false;
        if (res.success) this.skills.set(res.data);
      },
      error: () => {
        this.isReordering = false;
        this.load();
      }
    });
  }
}
