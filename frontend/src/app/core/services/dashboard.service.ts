import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:5000/api/dashboard';

  // CRUD generic
  getAll(entity: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/${entity}`);
  }

  getById(entity: string, id: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/${entity}/${id}`);
  }

  create(entity: string, data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/${entity}`, data);
  }

  update(entity: string, id: string, data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/${entity}/${id}`, data);
  }

  delete(entity: string, id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${entity}/${id}`);
  }

  reorder(entity: string, orderedIds: string[]): Observable<any> {
    return this.http.patch(`${this.apiUrl}/${entity}/reorder`, { orderedIds });
  }

  // Education (singleton)
  updateEducation(data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/education`, data);
  }

  // Profile
  updateProfile(data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/profile`, data);
  }

  uploadAvatar(formData: FormData): Observable<any> {
    return this.http.post(`${this.apiUrl}/avatar`, formData);
  }

  uploadCV(formData: FormData): Observable<any> {
    return this.http.post(`${this.apiUrl}/cv`, formData);
  }

  // AI
  generateCareerContent(action: string, notes = ''): Observable<any> {
    return this.http.post(`http://localhost:5000/api/ai/generate`, { action, notes });
  }

  suggest(notes: string, type: string): Observable<any> {
    return this.generateCareerContent(type, notes);
  }

  // Analytics
  getOverview(): Observable<any> {
    return this.http.get(`http://localhost:5000/api/stats/overview`);
  }

  getCountries(): Observable<any> {
    return this.http.get(`http://localhost:5000/api/stats/countries`);
  }

  getTimeline(): Observable<any> {
    return this.http.get(`http://localhost:5000/api/stats/timeline`);
  }

  getRecentVisitors(): Observable<any> {
    return this.http.get(`http://localhost:5000/api/stats/recent`);
  }

  // Messages
  getMessages(): Observable<any> {
    return this.http.get(`http://localhost:5000/api/contact/messages`);
  }

  markMessageAsRead(id: string): Observable<any> {
    return this.http.put(`http://localhost:5000/api/contact/messages/${id}/read`, {});
  }

  deleteMessage(id: string): Observable<any> {
    return this.http.delete(`http://localhost:5000/api/contact/messages/${id}`);
  }
}
