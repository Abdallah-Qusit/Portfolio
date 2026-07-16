import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:5000/api';

  getProfile(): Observable<any> {
    return this.http.get(`${this.apiUrl}/profile`);
  }

  getProjects(): Observable<any> {
    return this.http.get(`${this.apiUrl}/projects`);
  }

  getExperience(): Observable<any> {
    return this.http.get(`${this.apiUrl}/experience`);
  }

  getSkills(): Observable<any> {
    return this.http.get(`${this.apiUrl}/skills`);
  }

  getEducation(): Observable<any> {
    return this.http.get(`${this.apiUrl}/education`);
  }

  getCourses(): Observable<any> {
    return this.http.get(`${this.apiUrl}/courses`);
  }

  sendContact(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/contact`, data);
  }

  downloadCV(): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/cv/download`, { responseType: 'blob' });
  }
}
