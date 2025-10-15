import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class TaskService {

  constructor(private http: HttpClient) { }

  createTask(taskDto: any, image: File): Observable<any> {
    const formData = new FormData();
    formData.append('image', image);
    formData.append('taskDto', JSON.stringify(taskDto));

    return this.http.post<any>(`${environment.apiUrl}/api/tasks/create`, formData, {
      headers: this.createAuthorizationHeader()
    });
  }

  getAllTasks(): Observable<any> {
    return this.http.get(`${environment.apiUrl}/api/tasks`, {
      headers: this.createAuthorizationHeader()
    });
  }

  getTaskById(taskId: number): Observable<any> {
    return this.http.get(`${environment.apiUrl}/api/tasks/${taskId}`, {
      headers: this.createAuthorizationHeader()
    });
  }

  updateTask(taskId: number, taskData: any): Observable<any> {
    return this.http.put(`${environment.apiUrl}/api/tasks/${taskId}`, taskData, {
      headers: this.createAuthorizationHeader()
    });
  }

  updateTaskImage(taskId: number, image: File): Observable<any> {
    const formData = new FormData();
    formData.append('image', image);

    return this.http.put(`${environment.apiUrl}/api/tasks/${taskId}/image`, formData, {
      headers: this.createAuthorizationHeader()
    });
  }

  deleteTask(taskId: number): Observable<any> {
    return this.http.delete(`${environment.apiUrl}/api/tasks/${taskId}`, {
      headers: this.createAuthorizationHeader()
    });
  }

  getTasksByServiceId(serviceId: number): Observable<any> {
    return this.http.get(`${environment.apiUrl}/api/tasks/service/${serviceId}`, {
      headers: this.createAuthorizationHeader()
    });
  }

  private createAuthorizationHeader(): HttpHeaders {
    let authHeaders: HttpHeaders = new HttpHeaders();
    const token = localStorage.getItem('token');
    if (token) {
      return authHeaders.set('Authorization', 'Bearer ' + token);
    }
    return authHeaders;
  }
}
