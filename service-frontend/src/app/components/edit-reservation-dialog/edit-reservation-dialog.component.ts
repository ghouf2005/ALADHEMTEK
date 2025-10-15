import { Component, Inject, OnInit } from '@angular/core';
import {
  MAT_DIALOG_DATA,
  MatDialogRef,
  MatDialogContent,
  MatDialogActions,
  MatDialogClose,
  MatDialogTitle
} from '@angular/material/dialog';
import {
  MatFormField,
  MatInput,
  MatLabel,
  MatSuffix
} from '@angular/material/input';
import {
  MatDatepicker,
  MatDatepickerInput,
  MatDatepickerToggle
} from '@angular/material/datepicker';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { MatSelect, MatSelectTrigger } from '@angular/material/select';
import { MatOption } from '@angular/material/core';
import { ReservationService } from '../../services/reservation.service';
import { Service } from '../../models/service.model';
import { Reservation } from '../../models/reservation-interface';

@Component({
  selector: 'app-edit-reservation-dialog',
  standalone: true,
  imports: [
    MatDialogContent,
    MatFormField,
    MatInput,
    MatSuffix,
    MatLabel,
    MatDatepickerToggle,
    MatDatepicker,
    MatDatepickerInput,
    CommonModule,
    MatDialogActions,
    FormsModule,
    MatButton,
    MatDialogClose,
    MatDialogTitle,
    MatSelect,
    MatOption,
    MatSelectTrigger
  ],
  templateUrl: './edit-reservation-dialog.component.html',
  styleUrls: ['./edit-reservation-dialog.component.css']
})
export class EditReservationDialogComponent implements OnInit {
  selectedService: Service | null = null;
  services: Service[] = [];

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: Reservation,
    private dialogRef: MatDialogRef<EditReservationDialogComponent>,
    private reservationService: ReservationService
  ) {}

  ngOnInit() {
    // Hardcoded services with categories
    this.services = [
      {
        id: 1,
        name: 'Plumber',
        description: '',
        img: '',
        tasks: [],
        category: { name: 'Home Repair' }
      },
      {
        id: 5,
        name: 'Cleaning',
        description: '',
        img: '',
        tasks: [],
        category: { name: 'Housekeeping' }
      },
      {
        id: 3,
        name: 'Electrician',
        description: '',
        img: '',
        tasks: [],
        category: { name: 'Electrical' }
      },
      {
        id: 4,
        name: 'Follow-up Appointment',
        description: '',
        img: '',
        tasks: [],
        category: { name: 'Other' }
      }
    ];

    this.data = {
      ...this.data,
      note: this.data.note || '',
      startday: this.data.startday || '',
      startTime: this.data.startTime || '',
      status: this.data.status || 'PENDING'
    };

    // You can optionally select a default service (e.g., the first)
    this.selectedService = this.services[0];

    console.log('Initialized data:', this.data);
  }

  onServiceChange(serviceId: number) {
    this.selectedService = this.services.find(s => s.id === serviceId) || null;

    console.log('Selected service:', this.selectedService);
    console.log('Category:', this.selectedService?.category?.name);
  }

  save() {
    console.log('Saving reservation:', this.data);
    console.log('Selected service category:', this.selectedService?.category?.name);

    this.reservationService.updateReservation(this.data.id!, this.data).subscribe({
      next: updatedReservation => {
        console.log('Update successful. Response:', updatedReservation);
        this.dialogRef.close(updatedReservation);
      },
      error: err => {
        console.error('Update failed:', err);
      }
    });
  }
}
