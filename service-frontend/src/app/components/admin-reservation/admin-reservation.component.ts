import {
  Component,
  OnInit,
  ViewChild,
  ViewEncapsulation
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ReservationService } from '../../services/reservation.service';
import { SalarieInterface } from '../../models/salarie-interface';
import { addMonths } from 'date-fns';
import { MatNativeDateModule } from '@angular/material/core';
import {
  CalendarModule,
  CalendarMonthViewComponent,
  CalendarEvent,
  CalendarDateFormatter,
  CalendarNativeDateFormatter,
  CalendarEventTitleFormatter,
  CalendarA11y,
  CalendarUtils,
  DateAdapter
} from 'angular-calendar';
import { CustomCalendarUtils } from '../../utils/custom-calendar-utils';
import { adapterFactory } from 'angular-calendar/date-adapters/date-fns';
import { ConsultantAssignmentDialogComponent } from '../consultant-assignment-dialog/consultant-assignment-dialog.component';
import { Reservation } from '../../models/reservation-interface';
import { ClientInterface } from '../../models/client-interface';

type ReservationWithRelations = Reservation & {
  client?: {
    firstName: string;
    lastName: string;
  };
  salarie?: {
    firstName: string;
    lastName: string;
  };
};

@Component({
  selector: 'app-admin-reservation',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  imports: [
    CommonModule,
    MatDialogModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatButtonModule,
    MatIconModule,
    FormsModule,
    MatTooltipModule,
    CalendarModule,
    MatNativeDateModule
  ],
  providers: [
    { provide: DateAdapter, useFactory: adapterFactory },
    { provide: CalendarUtils, useClass: CustomCalendarUtils },
    { provide: CalendarDateFormatter, useClass: CalendarNativeDateFormatter },
    { provide: CalendarEventTitleFormatter, useClass: CalendarEventTitleFormatter },
    { provide: CalendarA11y }
  ],
  templateUrl: './admin-reservation.component.html',
  styleUrls: ['./admin-reservation.component.css']
})
export class AdminReservationComponent implements OnInit {
  viewDate: Date = new Date();

  events: {
    title: string;
    start: Date;
    cssClass: string;
    meta: {
      id: number | undefined;
      clientId: number;
      client: { firstName: string; lastName: string } | undefined;
      salarie: { firstName: string; lastName: string } | undefined;
      clientName: string;
      salarieName: string;
      taskIds: number[];
      reservationDate: string;
      note: string | undefined;
      startday: string;
      startTime: string;
      address: string;
      totalPrice: number | undefined;
      status: string | undefined;
      assigned: boolean
    }
  }[] = [];

  @ViewChild(CalendarMonthViewComponent) calendar!: CalendarMonthViewComponent;

  constructor(
    private reservationService: ReservationService,
    public dialog: MatDialog
  ) {}

  ngOnInit() {
    this.loadReservations();
  }

  addMonths(date: Date, months: number): Date {
    return addMonths(date, months);
  }

  loadReservations() {
    this.reservationService.getAllReservations().subscribe({
      next: (data: ReservationWithRelations[]) => {
        this.events = data.map(reservation => {
          const clientName = `${reservation.client?.firstName ?? ''} ${reservation.client?.lastName ?? ''}`.trim();
          const salarieName = `${reservation.salarie?.firstName ?? ''} ${reservation.salarie?.lastName ?? ''}`.trim();

          return {
            title: clientName || 'No Client',
            start: new Date(reservation.reservationDate || ''),
            cssClass: reservation.status === 'CONFIRMED' ? 'bg-green-500' : 'bg-blue-500',
            meta: {
              id: reservation.id,
              clientId: reservation.clientId, // You can also coerce this to `number | undefined` if needed
              client: reservation.client,
              salarie: reservation.salarie,
              clientName,
              salarieName,
              taskIds: reservation.taskIds,
              reservationDate: reservation.reservationDate,
              note: reservation.note,
              startday: reservation.startday,
              startTime: reservation.startTime,
              address: reservation.address,
              totalPrice: reservation.totalPrice,
              status: reservation.status,
              assigned: reservation.status === 'CONFIRMED'
            }
          };
        });
      },
      error: err => console.error('Error loading reservations:', err)
    });
  }


  beforeViewRender(event: { period: any }) {
    // Optional customization hook
  }

  openConsultantPopup(date: Date) {
    const clickedDate = new Date(date);
    clickedDate.setHours(0, 0, 0, 0);

    const reservationsOnDate = this.events
      .filter(event => {
        const eventDate = new Date(event.start);
        eventDate.setHours(0, 0, 0, 0);
        return eventDate.getTime() === clickedDate.getTime();
      })
      .map(event => event.meta);

    if (!reservationsOnDate.length) {
      alert('No reservations for this date.');
      return;
    }

    this.dialog.open(ConsultantAssignmentDialogComponent, {
      data: { reservations: reservationsOnDate },
      width: '500px'
    }).afterClosed().subscribe(result => {
      if (result?.reservationId && result?.consultantId) {
        this.reservationService.assignConsultantToReservation(result.reservationId, result.consultantId).subscribe({
          next: () => this.loadReservations(),
          error: err => console.error('Error assigning consultant:', err)
        });
      }
    });
  }

  handleEventClick(event: { event: CalendarEvent }) {
    const reservation = event.event.meta;

    if (!reservation?.id) {
      console.error('Reservation ID is missing in meta');
      return;
    }

    this.dialog.open(ConsultantAssignmentDialogComponent, {
      data: {
        reservationId: reservation.id,
        reservationDate: reservation.reservationDate,
        clientName: reservation.clientName || 'No Client',
        serviceName: reservation.taskIds?.join(', ') || 'No tasks'
      },
      width: '400px'
    }).afterClosed().subscribe(result => {
      if (result?.reservationId && result?.consultantId) {
        this.reservationService.assignConsultantToReservation(result.reservationId, result.consultantId).subscribe({
          next: () => this.loadReservations(),
          error: err => console.error('Error assigning consultant:', err)
        });
      }
    });
  }
}
