import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {SalarieInterface} from '../models/salarie-interface';
@Injectable({
  providedIn: 'root'
})
export class ConsultantService {

  private baseUrl = 'http://localhost:8080/api/salaries';
  constructor(private http: HttpClient) {}
  getAll(): Observable<SalarieInterface[]> {
    return this.http.get<SalarieInterface[]>(`${this.baseUrl}/get-all`);
  }

  getById(id: number): Observable<SalarieInterface> {
    return this.http.get<SalarieInterface>(`${this.baseUrl}/get-salarie/${id}`);
  }

  update(id: number, dto: SalarieInterface): Observable<SalarieInterface> {
    return this.http.put<SalarieInterface>(`${this.baseUrl}/update/${id}`, dto);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/delete/${id}`);
  }
  approve(id: number): Observable<SalarieInterface> {
    return this.http.put<SalarieInterface>(`${this.baseUrl}/approve/${id}`, {});
  }


  reject(id: number): Observable<SalarieInterface> {
    return this.http.put<SalarieInterface>(`${this.baseUrl}/reject/${id}`, {});
  }
}
