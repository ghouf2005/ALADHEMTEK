import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { FormsModule } from '@angular/forms';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { SalarieInterface } from '../../models/salarie-interface';
import { ReservationService } from '../../services/reservation.service';

@Component({
  selector: 'app-consultant-assignment-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatSelectModule, MatButtonModule, FormsModule],
  templateUrl: './consultant-assignment-dialog.component.html'
})
export class ConsultantAssignmentDialogComponent {
  selectedReservationId?: number;
  selectedConsultantId?: number;
  consultants: SalarieInterface[] = [];

  constructor(
    public dialogRef: MatDialogRef<ConsultantAssignmentDialogComponent>,
    private reservationService: ReservationService,
    @Inject(MAT_DIALOG_DATA) public data: { reservations: any[] }
  ) {}

  ngOnInit() {
    if (this.data.reservations.length > 0) {
      this.selectedReservationId = this.data.reservations[0].id;
      if (this.selectedReservationId !== undefined) {
        this.loadConsultantsForReservation(this.selectedReservationId);
      }
    }
  }


  onReservationChange() {
    this.selectedConsultantId = undefined;
    if (this.selectedReservationId) {
      this.loadConsultantsForReservation(this.selectedReservationId);
    } else {
      this.consultants = [];
    }
  }

  loadConsultantsForReservation(reservationId: number) {
    const reservation = this.data.reservations.find(r => r.id === reservationId);
    if (!reservation) {
      this.consultants = [];
      return;
    }

    // serviceName is treated as profession/job here
    this.reservationService.getFreeConsultants(reservation.serviceName).subscribe({
      next: (consultants) => this.consultants = consultants,
      error: (err) => {
        console.error('Error loading consultants:', err);
        this.consultants = [];
      }
    });
  }

  assign() {
    if (!this.selectedConsultantId) {
      alert('Please select a consultant before assigning.');
      return;
    }

    if (this.selectedReservationId === undefined) {
      alert('Reservation ID is missing.');
      return;
    }

    this.reservationService.assignConsultantToReservation(
      this.selectedReservationId,
      this.selectedConsultantId
    ).subscribe({
      next: (updatedReservation) => {
        this.dialogRef.close(updatedReservation);
      },
      error: (err) => {
        console.error('Assignment error:', err);
        alert(err?.error?.message || 'Error assigning consultant.');
      }
    });
  }
}

