import { Component, OnInit, ViewChild, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog } from '@angular/material/dialog';
import { ViewReservationDialogComponent } from '../view-reservation-dialog/view-reservation-dialog.component';
import { ReservationService } from '../../services/reservation.service';
import { Reservation} from '../../models/reservation-interface';
import {EditReservationDialogComponent} from '../edit-reservation-dialog/edit-reservation-dialog.component';
@Component({
  selector: 'app-my-reservations',
  standalone: true,
  imports: [
    CommonModule,
    HttpClientModule,
    MatTableModule,
    MatIconModule,
    MatTooltipModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatPaginatorModule
  ],
  templateUrl: './client-reservation-manag.component.html',
  styleUrls: ['./client-reservation-manag.component.css']
})
export class ClientReservationsManagComponent implements OnInit, AfterViewInit {
  reservations: Reservation[] = [];
  loading = true;

  // Define columns to display
  displayedColumns: string[] = ['serviceName', 'date', 'notes', 'actions'];

  // Data source for Material table
  dataSource = new MatTableDataSource<Reservation>([]);

  // Reference to paginator
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  constructor(
    private reservationService: ReservationService,
    private dialog: MatDialog,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.fetchReservations(); // Load reservations on component init
  }

  ngAfterViewInit(): void {
    // Ensure paginator is set after view initialization
    this.dataSource.paginator = this.paginator;
    this.cdr.detectChanges(); // Force change detection
  }

  // Fetch user's reservations from the API
  fetchReservations(): void {
    this.loading = true;
    this.reservationService.getMyReservations().subscribe({
      next: (data) => {
        this.reservations = data;
        this.dataSource.data = data; // Bind data to table
        this.dataSource.paginator = this.paginator; // Reassign paginator after data update
        this.loading = false;
        this.cdr.detectChanges(); // Force change detection after data update
      },
      error: (err) => {
        console.error('Error fetching reservations:', err);
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  // Show reservation details in dialog
  viewReservation(reservation: Reservation) {
    this.dialog.open(ViewReservationDialogComponent, {
      width: '400px',
      data: reservation
    });
  }

  // Prompt user to edit notes, then send update to API
  editReservation(reservation: Reservation) {
    const dialogRef = this.dialog.open(EditReservationDialogComponent, { // make sure name matches import
      width: '500px',
      data: { ...reservation }
    });

    dialogRef.afterClosed().subscribe(updatedData => {
      if (updatedData) {
        const index = this.reservations.findIndex(r => r.id === updatedData.id);
        if (index !== -1) {
          this.reservations[index] = updatedData;
          this.dataSource.data = [...this.reservations];
          this.dataSource.paginator = this.paginator;
          this.cdr.detectChanges();
        }
      }
    });
  }


  // Delete reservation with confirmation
  deleteReservation(reservation: Reservation): void {
    if (confirm(`Are you sure you want to delete reservation #${reservation.id}?`)) {
      this.reservationService.deleteReservation(reservation.id!).subscribe({
        next: () => {
          alert('Reservation deleted.');
          this.fetchReservations(); // Refresh data
        },
        error: (err) => {
          console.error('Error deleting reservation:', err);
        }
      });
    }
  }
}

