import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class CategoryService {

  constructor(private http: HttpClient) { }

  createCategory(categoryDto: {name: string, description: string}, image: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', image);
    formData.append('categoryDto', JSON.stringify(categoryDto));

    return this.http.post(`${environment.apiUrl}/api/admin/categories`, formData, {
      headers: this.createAuthorizationHeader()
    });
  }

  getAllCategories(): Observable<any> {
    return this.http.get(`${environment.apiUrl}/api/categories`, {
      headers: this.createAuthorizationHeader()
    });
  }

  updateCategory(categoryId: number, categoryDto: {name: string, description: string}): Observable<any> {
    return this.http.put(`${environment.apiUrl}/api/categories/${categoryId}`, categoryDto, {
      headers: this.createAuthorizationHeader()
    });
  }

  deleteCategory(categoryId: number): Observable<any> {
    return this.http.delete(`${environment.apiUrl}/api/categories/${categoryId}`, {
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
