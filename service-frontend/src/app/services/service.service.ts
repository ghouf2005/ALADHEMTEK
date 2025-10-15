import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ServiceDto } from '../models/service-dto';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ServiceService {
  private baseUrl = `${environment.apiUrl}/api/services`;

  constructor(private http: HttpClient) {}

  getAllServicesWithTasks(): Observable<ServiceDto[]> {
    // FIXED: removed `/with-tasks`
    return this.http.get<ServiceDto[]>(`${this.baseUrl}`);
  }

  // Additional methods for admin functionality
  createService(serviceDto: {name: string, description: string, categoryId: number}, image: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', image);
    formData.append('serviceDto', JSON.stringify(serviceDto));

    return this.http.post(this.baseUrl + '/create', formData, {
      headers: this.createAuthorizationHeader()
    });
  }

  getAllServices(): Observable<any> {
    return this.http.get(this.baseUrl, {
      headers: this.createAuthorizationHeader()
    });
  }

  getServiceById(serviceId: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/${serviceId}`, {
      headers: this.createAuthorizationHeader()
    });
  }

  updateService(serviceId: number, serviceData: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/${serviceId}`, serviceData, {
      headers: this.createAuthorizationHeader()
    });
  }

  deleteService(serviceId: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/${serviceId}`, {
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
