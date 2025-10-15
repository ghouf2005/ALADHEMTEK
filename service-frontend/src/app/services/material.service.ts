import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Material } from '../models/Material';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class MaterialService {

  constructor(private http: HttpClient) { }

  addMaterialToTask(taskId: number, material: { name: string, quantity: number }): Observable<Material> {
    return this.http.post<Material>(`${environment.apiUrl}/api/materials/task/${taskId}`, material, {
      headers: this.createAuthorizationHeader()
    });
  }

  getAllMaterials(): Observable<Material[]> {
    return this.http.get<Material[]>(`${environment.apiUrl}/api/materials`, {
      headers: this.createAuthorizationHeader()
    });
  }

  getMaterialById(materialId: number): Observable<Material> {
    return this.http.get<Material>(`${environment.apiUrl}/api/materials/${materialId}`, {
      headers: this.createAuthorizationHeader()
    });
  }

  getMaterialsByTaskId(taskId: number): Observable<Material[]> {
    return this.http.get<Material[]>(`${environment.apiUrl}/api/materials/task/${taskId}`, {
      headers: this.createAuthorizationHeader()
    });
  }

  updateMaterial(materialId: number, material: Material): Observable<Material> {
    return this.http.put<Material>(`${environment.apiUrl}/api/materials/${materialId}`, material, {
      headers: this.createAuthorizationHeader()
    });
  }

  deleteMaterial(materialId: number): Observable<any> {
    return this.http.delete(`${environment.apiUrl}/api/materials/${materialId}`, {
      headers: this.createAuthorizationHeader()
    });
  }

  getDistinctMaterialNames(): Observable<string[]> {
    return this.http.get<string[]>(`${environment.apiUrl}/api/materials/names`, {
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
