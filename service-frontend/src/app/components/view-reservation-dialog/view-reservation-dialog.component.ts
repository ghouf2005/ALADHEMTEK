import { Component, Inject } from '@angular/core';
import {
  MAT_DIALOG_DATA,
  MatDialogActions,
  MatDialogClose,
  MatDialogContent,
  MatDialogTitle
} from '@angular/material/dialog';
import {MatButton} from '@angular/material/button';
import {DatePipe} from '@angular/common';

@Component({
  selector: 'app-view-reservation-dialog',
  imports: [
    MatDialogContent,
    MatDialogActions,
    MatDialogClose,
    MatButton,
    MatDialogTitle,
    DatePipe
  ],
  templateUrl: './view-reservation-dialog.component.html'
})
export class ViewReservationDialogComponent {
  constructor(@Inject(MAT_DIALOG_DATA) public data: any) {}
}

