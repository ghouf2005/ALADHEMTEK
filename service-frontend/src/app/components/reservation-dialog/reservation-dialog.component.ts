import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ReservationService } from '../../services/reservation.service';
import { Task, Reservation } from '../../models/reservation-interface';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatNativeDateModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-reservation-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatButtonModule,
    MatCheckboxModule,
    MatNativeDateModule,
    MatIconModule
  ],
  templateUrl: './reservation-dialog.component.html',
  styleUrls: ['./reservation-dialog.component.css']
})
export class ReservationDialogComponent implements OnInit {
  form!: FormGroup;
  selectedTaskIds: number[] = [];
  totalPrice = 0;
  totalDuration = 0;
  estimatedEndTime = '';
  minDate = new Date();

  constructor(
    private fb: FormBuilder,
    private reservationService: ReservationService,
    public dialogRef: MatDialogRef<ReservationDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { reservation?: Reservation, service?: any }
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      date: [this.data.reservation?.startday || '', Validators.required],
      time: [this.data.reservation?.startTime || '', Validators.required],
      address: [this.data.reservation?.address || '', Validators.required],
      note: [this.data.reservation?.note || '']
    });
    this.selectedTaskIds = this.data.reservation?.taskIds ? [...this.data.reservation.taskIds] : [];
    
    // Calculate initial totalPrice and totalDuration if editing existing reservation
    if (this.data.reservation?.taskIds && this.data.service?.tasks) {
      this.calculateInitialTotals();
    }
    
    this.form.valueChanges.subscribe(() => this.updateEstimatedEndTime());
  }

  private calculateInitialTotals(): void {
    this.totalPrice = 0;
    this.totalDuration = 0;
    
    if (this.data.service?.tasks) {
      this.data.service.tasks.forEach((task: Task) => {
        if (this.selectedTaskIds.includes(task.id)) {
          this.totalPrice += task.price || 0;
          this.totalDuration += task.duration;
        }
      });
    }
    
    this.updateEstimatedEndTime();
  }

  onTaskToggle(task: Task, checked: boolean) {
    const price = task.price || 0; // Use price set by backend, fallback to 0
    if (checked) {
      this.selectedTaskIds.push(task.id);
      this.totalPrice += price;
      this.totalDuration += task.duration;
    } else {
      this.selectedTaskIds = this.selectedTaskIds.filter(id => id !== task.id);
      this.totalPrice -= price;
      this.totalDuration -= task.duration;
    }
    this.updateEstimatedEndTime();
  }

  updateEstimatedEndTime() {
    const dateStr = this.form.value.date;
    const timeStr = this.form.value.time;

    if (!dateStr || !timeStr || this.totalDuration === 0) {
      this.estimatedEndTime = '';
      return;
    }

    const [hours, minutes] = timeStr.split(':').map(Number);
    const start = new Date(dateStr);
    start.setHours(hours);
    start.setMinutes(minutes);

    const end = new Date(start.getTime() + this.totalDuration * 60000);
    this.estimatedEndTime = end.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  onSubmit() {
    if (this.form.invalid || this.selectedTaskIds.length === 0) return;
    const baseReservation = {
      taskIds: this.selectedTaskIds,
      reservationDate: new Date(this.form.value.date).toISOString(),
      address: this.form.value.address,
      note: this.form.value.note,
      startday: this.form.value.date,
      startTime: this.form.value.time
    };
    if (this.data.reservation) {
      // Editing existing reservation (include clientId)
      const reservation: Reservation = {
        ...baseReservation,
        clientId: this.data.reservation.clientId,
        id: this.data.reservation.id
      };
      this.reservationService.updateReservation(this.data.reservation.id!, reservation).subscribe({
        next: () => this.dialogRef.close(reservation),
        error: (err: any) => console.error(err)
      });
    } else {
      // Creating new reservation (do NOT include clientId)
      this.reservationService.createReservation(baseReservation as Reservation).subscribe({
        next: () => this.dialogRef.close(baseReservation),
        error: (err: any) => console.error(err)
      });
    }
  }

  getServiceIcon(service: any): string {
    switch ((service.categoryName || '').toLowerCase()) {
      case 'plomberie': return 'plumbing';
      case 'électricité': return 'electrical_services';
      case 'nettoyage': return 'cleaning_services';
      default: return 'build';
    }
  }
}
