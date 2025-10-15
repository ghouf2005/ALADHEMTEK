import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { ClientSidebarComponent } from '../client-sidebar/client-sidebar.component';
import { Reservation } from '../../models/reservation-interface';
import { ReservationService } from '../../services/reservation.service';
import { ReservationDialogComponent } from '../reservation-dialog/reservation-dialog.component';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-client-dashboard',
  imports: [
    CommonModule,
    DatePipe,
    MatTableModule,
    MatButtonModule,
    ClientSidebarComponent
  ],
  templateUrl: './client-dashboard.component.html',
  styleUrl: './client-dashboard.component.css'
})
export class ClientDashboardComponent implements OnInit {
  reservations: Reservation[] = [];
  columnsToDisplay = ['id', 'date', 'totalPrice', 'status', 'actions'];

  constructor(
    private reservationService: ReservationService, 
    private dialog: MatDialog,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    console.log('Client dashboard - Is logged in:', this.authService.isLoggedIn());
    this.loadReservations();
  }

  loadReservations(): void {
    this.reservationService.getMyReservations().subscribe({
      next: (res) => (this.reservations = res),
      error: (err) => console.error('Erreur chargement réservations:', err)
    });
  }

  cancel(id: number): void {
    this.reservationService.deleteReservation(id).subscribe({
      next: () => this.loadReservations(),
      error: (err) => console.error('Erreur annulation:', err)
    });
  }

  edit(res: Reservation): void {
    const dialogRef = this.dialog.open(ReservationDialogComponent, {
      width: '600px',
      data: { reservation: res }
    });
    dialogRef.afterClosed().subscribe((result: Reservation | undefined) => {
      if (result) {
        this.reservationService.updateReservation(res.id!, result).subscribe({
          next: () => this.loadReservations(),
          error: (err) => console.error('Erreur modification:', err)
        });
      }
    });
  }
}
