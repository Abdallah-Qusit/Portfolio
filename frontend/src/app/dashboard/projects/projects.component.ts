import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DashboardService } from '../../core/services/dashboard.service';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [CommonModule, FormsModule, ConfirmDialogComponent],
  templateUrl: './projects.component.html',
  styleUrl: './projects.component.css'
})
export class ProjectsComponent implements OnInit {
  private db = inject(DashboardService);
  
  projects = signal<any[]>([]);
  draggingId: string | null = null;
  isReordering = false;
  showForm = false;
  isSaving = false;
  editingId: string | null = null;
  
  // Confirm dialog state
  isConfirmOpen = false;
  itemToDeleteId: string | null = null;
  
  formData: any = {};
  techString = '';

  ngOnInit() { this.load(); }
  
  load() {
    this.db.getAll('projects').subscribe(res => {
      if(res.success) this.projects.set(res.data);
    });
  }

  openForm() {
    this.editingId = null;
    this.formData = { featured: false, order: 0 };
    this.techString = '';
    this.showForm = true;
  }

  editProject(p: any) {
    this.editingId = p._id;
    this.formData = { ...p };
    this.techString = p.technologies ? p.technologies.join(', ') : '';
    this.showForm = true;
  }

  closeForm() { this.showForm = false; }

  saveProject() {
    this.isSaving = true;
    this.formData.technologies = this.techString.split(',').map(s => s.trim()).filter(s => s);
    
    if (this.editingId) {
      this.db.update('projects', this.editingId, this.formData).subscribe({
        next: () => { this.isSaving = false; this.closeForm(); this.load(); },
        error: () => this.isSaving = false
      });
    } else {
      this.db.create('projects', this.formData).subscribe({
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
      this.db.delete('projects', this.itemToDeleteId).subscribe(() => {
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
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'move';
    }
  }

  onDrop(event: DragEvent, targetId: string) {
    event.preventDefault();
    const sourceId = this.draggingId || event.dataTransfer?.getData('text/plain') || null;
    if (!sourceId || sourceId === targetId) return;

    const currentProjects = [...this.projects()];
    const sourceIndex = currentProjects.findIndex((item) => item._id === sourceId);
    const targetIndex = currentProjects.findIndex((item) => item._id === targetId);
    if (sourceIndex === -1 || targetIndex === -1) return;

    const [moved] = currentProjects.splice(sourceIndex, 1);
    currentProjects.splice(targetIndex, 0, moved);
    const newProjects = currentProjects.map((item, index) => ({ ...item, order: index + 1 }));
    this.projects.set(newProjects);
    this.persistOrder();
  }

  onDragEnd() {
    this.draggingId = null;
  }

  persistOrder() {
    const orderedIds = this.projects().map((project) => project._id);
    this.isReordering = true;

    this.db.reorder('projects', orderedIds).subscribe({
      next: (res) => {
        this.isReordering = false;
        if (res.success) {
          this.projects.set(res.data);
        }
      },
      error: () => {
        this.isReordering = false;
        this.load();
      }
    });
  }
}
