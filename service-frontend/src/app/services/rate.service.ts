import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class RateService {

  constructor(private http: HttpClient) { }

  addRateToTask(taskId: number, rate: { price: number, startDate?: string, endDate?: string }): Observable<any> {
    return this.http.post(`${environment.apiUrl}/api/rates/task/${taskId}`, rate, {
      headers: this.createAuthorizationHeader()
    });
  }

  getAllRates(): Observable<any[]> {
    return this.http.get<any[]>(`${environment.apiUrl}/api/rates`, {
      headers: this.createAuthorizationHeader()
    });
  }

  getRateById(rateId: number): Observable<any> {
    return this.http.get(`${environment.apiUrl}/api/rates/${rateId}`, {
      headers: this.createAuthorizationHeader()
    });
  }

  getRatesByTaskId(taskId: number): Observable<any[]> {
    return this.http.get<any[]>(`${environment.apiUrl}/api/rates/task/${taskId}`, {
      headers: this.createAuthorizationHeader()
    });
  }

  getCurrentRateByTaskId(taskId: number): Observable<any> {
    return this.http.get(`${environment.apiUrl}/api/rates/task/${taskId}/current`, {
      headers: this.createAuthorizationHeader()
    });
  }

  getRateHistoryByTaskId(taskId: number): Observable<any[]> {
    return this.http.get<any[]>(`${environment.apiUrl}/api/rates/task/${taskId}/history`, {
      headers: this.createAuthorizationHeader()
    });
  }

  updateRate(rateId: number, rate: { price: number, startDate?: string, endDate?: string }): Observable<any> {
    return this.http.put(`${environment.apiUrl}/api/rates/${rateId}`, rate, {
      headers: this.createAuthorizationHeader()
    });
  }

  deleteRate(rateId: number): Observable<any> {
    return this.http.delete(`${environment.apiUrl}/api/rates/${rateId}`, {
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
