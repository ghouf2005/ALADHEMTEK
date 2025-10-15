import { Injectable } from '@angular/core';
import {throwError,Observable, tap} from 'rxjs';
import { catchError } from 'rxjs/operators';
import { UserInterface} from '../models/user-interface';
import {ClientInterface} from '../models/client-interface';
import {SalarieInterface} from '../models/salarie-interface';
import {HttpClient, HttpHeaders} from '@angular/common/http';
import {LoginResponse} from '../models/login-response';
import {Router} from '@angular/router';
@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private baseUrl = 'http://localhost:8080/api';
  constructor(private http: HttpClient, private router: Router) { }

  /*login(email: string, password: string): Observable<LoginResponse> {
    localStorage.clear(); // clear old data
    console.log('Attempting login with email:', email);

    return this.http.post<LoginResponse>(`${this.baseUrl}/login`, { email, password }).pipe(
      tap(res => {
        console.log('Login successful:', res);
        console.log('Raw role from backend:', res.role);

        const normalizedRole = res.role.replace('ROLE_', '').toLowerCase();
        console.log('Normalized role:', normalizedRole);

        localStorage.setItem('jwt', res.token);
        localStorage.setItem('role', normalizedRole);

        this.redirectUser(normalizedRole);
      }),
      catchError(err => {
        console.error('Login error:', err);
        return throwError(() => new Error('Login failed, check your credentials or network.'));
      })
    );
  }*/

  login(email: string, password: string): Observable<LoginResponse> {
    localStorage.clear();
    console.log('Attempting login with email:', email);

    return this.http.post<LoginResponse>(`${this.baseUrl}/login`, { email, password }).pipe(
      tap(res => {
        console.log('Login successful:', res);
        console.log('Raw roles from backend:', res.roles);

        // Use the first role, if available
        const firstRole = res.roles.length > 0 ? res.roles[0] : 'ROLE_UNKNOWN';
        const normalizedRole = firstRole.replace('ROLE_', '').toLowerCase();

        console.log('Normalized role:', normalizedRole);

        localStorage.setItem('jwt', res.token);
        localStorage.setItem('role', normalizedRole);

        this.redirectUser(normalizedRole);
      }),
      catchError(err => {
        console.error('Login error:', err);
        return throwError(() => new Error('Login failed, check your credentials or network.'));
      })
    );
  }

  private redirectUser(role: string): void {
    console.log('Redirecting user with role:', role); // should show admin

    if (role === 'admin') {
      this.router.navigate(['/admin/dashboard']);
    } else if (role === 'salarie') {
      this.router.navigate(['/salarie-dashboard']);
    } else if (role === 'client') {
      this.router.navigate(['/client-dashboard']);
    } else {
      this.router.navigate(['/']);
    }
  }

  /*registerClient(formData: FormData): Observable<any> {
    return this.http.post('/api/register', formData);
  }

  registerSalarie(salarie: SalarieInterface): Observable<SalarieInterface> {
    return this.http.post<SalarieInterface>(`${this.baseUrl}/register/salarie`, salarie);
  }*/

  logout() {
    sessionStorage.removeItem('jwt');
  }

  isLoggedIn(): boolean {
    return !!sessionStorage.getItem('jwt');
  }

  registerClient(formData: FormData): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/clients/save-client`, formData);
  }


  registerSalarie(formData: FormData): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/salaries/create-salarie`, formData);
  }



}
