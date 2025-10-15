import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Reservation } from '../models/reservation-interface';
import {Service} from '../models/service.model';
import {SalarieInterface} from '../models/salarie-interface';

@Injectable({
  providedIn: 'root'
})
export class ReservationService {
  private baseUrl = 'http://localhost:8080/api/reservations';
  private serviceUrl = 'http://localhost:8080/api/services';
  constructor(private http: HttpClient) {}

  createReservation(reservation: Reservation): Observable<Reservation> {
    return this.http.post<Reservation>(
      `${this.baseUrl}/create`,
      reservation
    );
  }

  getMyReservations(): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(`${this.baseUrl}/my`);
  }

  updateReservation(id: number, reservation: Reservation): Observable<Reservation> {
    return this.http.put<Reservation>(`${this.baseUrl}/update/${id}`, reservation);
  }

  deleteReservation(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/delete/${id}`);
  }
  /*getMyReservations(): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(`${this.baseUrl}/get-all-mine`);
  }*/

  assignConsultantToReservation(reservationId: number, salarieId: number): Observable<Reservation> {
    return this.http.post<Reservation>(`${this.baseUrl}/${reservationId}/assign`, { salarieId });
  }

  getServices(): Observable<Service[]> {
    return this.http.get<Service[]>(`${this.serviceUrl}/get-all`);
  }

  getFreeConsultants(profession?: string): Observable<SalarieInterface[]> {
    let url = `http://localhost:8080/api/salaries/free`;
    if (profession) {
      url += `?profession=${encodeURIComponent(profession)}`;
    }
    return this.http.get<SalarieInterface[]>(url);
  }


  updateReservationtoDone(id: number, data: any): Observable<any> {
    return this.http.put(`/api/reservations/${id}`, data);
  }

  createIntervention(data: any): Observable<any> {
    return this.http.post('/api/interventions', data);
  }
  getAllReservations(): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(`${this.baseUrl}/get-all`);
  }
}
