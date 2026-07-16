import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { DashboardService } from '../../core/services/dashboard.service';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-messages',
  standalone: true,
  imports: [CommonModule, DatePipe, ConfirmDialogComponent],
  templateUrl: './messages.component.html',
  styleUrl: './messages.component.css'
})
export class MessagesComponent implements OnInit {
  private db = inject(DashboardService);
  messages = signal<any[]>([]);

  // Confirm dialog state
  isConfirmOpen = false;
  itemToDeleteId: string | null = null;

  ngOnInit() {
    this.load();
  }

  load() {
    this.db.getMessages().subscribe(res => {
      if (res.success) {
        this.messages.set(res.data);
      }
    });
  }

  markAsRead(id: string) {
    this.db.markMessageAsRead(id).subscribe(res => {
      if (res.success) this.load();
    });
  }

  openDeleteConfirm(id: string) {
    this.itemToDeleteId = id;
    this.isConfirmOpen = true;
  }

  confirmDelete() {
    if (this.itemToDeleteId) {
      this.db.deleteMessage(this.itemToDeleteId).subscribe(res => {
        if (res.success) {
          this.load();
        }
        this.isConfirmOpen = false;
        this.itemToDeleteId = null;
      });
    }
  }

  cancelDelete() {
    this.isConfirmOpen = false;
    this.itemToDeleteId = null;
  }
}
