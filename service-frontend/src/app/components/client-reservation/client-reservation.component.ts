import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatButtonModule } from '@angular/material/button';
import { FormsModule } from '@angular/forms';
import { MatNativeDateModule } from '@angular/material/core';
import { Service} from '../../models/service.model';
import { ReservationService } from '../../services/reservation.service';
import { Reservation} from '../../models/reservation-interface';
import {MatIcon} from '@angular/material/icon';
import {Router, RouterModule} from '@angular/router';
import {CategoryService} from '../../services/category.service';
import {Category} from '../../models/category';
@Component({
  selector: 'app-client-reservation',
  standalone: true,
  imports: [
    CommonModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatButtonModule,
    FormsModule,
    MatNativeDateModule,
    MatIcon
  ],
  templateUrl: './client-reservation.component.html',
  styleUrls: ['./client-reservation.component.css']
})
export class ClientReservationComponent implements OnInit {
  reservationDate: Date = new Date();
  selectedCategoryId: number | null = null;
  notes: string = '';
  categories: Category[] = [];

  constructor(private reservationService: ReservationService,
              private router: Router,
              private serviceService: ReservationService,
              private categoryService: CategoryService) { }

  ngOnInit() {
    // Hardcoded services
    this.loadCategories();
  }
  loadCategories(): void {
    this.categoryService.getAllCategories().subscribe({
      next: (categories) => {
        this.categories = categories; // assumes API returns array matching Service[]
      },
      error: (err) => {
        console.error('Error fetching categories:', err);
      }
    });
  }

  submitReservation() {
    if (this.selectedCategoryId == null) {
      console.error('No service selected');
      alert('Please select a service');
      return;
    }

    // Convert Date to 'YYYY-MM-DD' string format
    const dateString = this.reservationDate.toISOString().substring(0, 10);

    const dto: Reservation = {
      startday: dateString,
      id: this.selectedCategoryId,
      note: this.notes,
      clientId: 0,
      taskIds: [],
      reservationDate: '',
      address: '',
      startTime: ''
    };

    this.reservationService.createReservation(dto).subscribe({
      next: (reservation) => {
        console.log('Reservation created successfully:', reservation);
        alert(`Reservation created! ID: ${reservation.id}`);
        this.resetForm();
      },
      error: (error) => {
        console.error('Failed to create reservation:', error);
        alert('Failed to create reservation. Please try again later.');
      }
    });
  }
// Navigate to /my-reservations
  goToMyReservations(): void {
    this.router.navigate(['/client/client-dashboard']);
  }
  private resetForm() {
    this.reservationDate = new Date();
    this.selectedCategoryId = null;
    this.notes = '';
  }
}

