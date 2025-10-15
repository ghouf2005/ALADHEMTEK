import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ClientInterface } from '../models/client-interface';

@Injectable({
  providedIn: 'root'
})
export class ClientService {
  private baseUrl = 'http://localhost:8080/api/clients';

  constructor(private http: HttpClient) {}

  getCurrentClient(): Observable<ClientInterface> {
    return this.http.get<ClientInterface>(`${this.baseUrl}/current`);
  }

  updateClient(id: number, clientData: Partial<ClientInterface>): Observable<ClientInterface> {
    return this.http.put<ClientInterface>(`${this.baseUrl}/update/${id}`, clientData);
  }

  changePassword(passwordData: { oldPassword: string; newPassword: string }): Observable<any> {
    return this.http.post(`${this.baseUrl}/change-password`, passwordData);
  }

  uploadProfilePicture(file: File): Observable<{ profilePic: string }> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<{ profilePic: string }>(`${this.baseUrl}/upload-picture`, formData);
  }
} 