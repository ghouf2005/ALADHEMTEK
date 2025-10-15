import { Component, Inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';

interface RateData {
  price: number | null;
  startDate: Date | null;
  endDate: Date | null;
}

@Component({
  selector: 'app-rate-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatIconModule
  ],
  template: `
    <div class="rate-dialog">
      <h2 mat-dialog-title>Nouveau tarif</h2>
      
      <div mat-dialog-content>
        <form [formGroup]="rateForm" class="rate-form">
          <!-- Prix -->
          <mat-form-field appearance="outline">
            <mat-label>Prix (€)</mat-label>
            <input matInput type="number" formControlName="price" min="0.01" max="9999.99" step="0.01" placeholder="0.00">
            <mat-error *ngIf="rateForm.get('price')?.hasError('required') && rateForm.get('price')?.touched">
              Le prix est requis
            </mat-error>
            <mat-error *ngIf="rateForm.get('price')?.hasError('min') && rateForm.get('price')?.touched">
              Le prix doit être supérieur à 0,01€
            </mat-error>
            <mat-error *ngIf="rateForm.get('price')?.hasError('max') && rateForm.get('price')?.touched">
              Le prix ne peut pas dépasser 9999,99€
            </mat-error>
          </mat-form-field>

          <!-- Date de début -->
          <mat-form-field appearance="outline">
            <mat-label>Date de début</mat-label>
            <input matInput [matDatepicker]="startPicker" formControlName="startDate" required>
            <mat-datepicker-toggle matIconSuffix [for]="startPicker"></mat-datepicker-toggle>
            <mat-datepicker #startPicker></mat-datepicker>
            <mat-hint>Date d'entrée en vigueur du nouveau tarif</mat-hint>
            <mat-error *ngIf="rateForm.get('startDate')?.hasError('required') && rateForm.get('startDate')?.touched">
              La date de début est requise
            </mat-error>
          </mat-form-field>

          <!-- Information explicative -->
          <div class="info-banner">
            <mat-icon>info</mat-icon>
            <div class="info-text">
              <strong>Information :</strong> Le tarif précédent sera automatiquement fermé la veille de cette date de début.
              Le nouveau tarif deviendra le tarif actuel (sans date de fin).
            </div>
          </div>
        </form>
      </div>

      <div mat-dialog-actions class="dialog-actions">
        <button mat-button (click)="onCancel()">Annuler</button>
        <button mat-raised-button color="primary" (click)="onSave()" [disabled]="rateForm.invalid">
          Ajouter le tarif
        </button>
      </div>
    </div>
  `,
  styles: [`
    .rate-dialog {
      min-width: 450px;
    }
    
    .rate-form {
      display: flex;
      flex-direction: column;
      gap: 16px;
      padding: 16px 0;
    }
    
    .dialog-actions {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      padding: 16px 0 0 0;
    }
    
    .info-banner {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      padding: 12px;
      background-color: #e3f2fd;
      border: 1px solid #bbdefb;
      border-radius: 4px;
      margin-top: 8px;
    }
    
    .info-banner mat-icon {
      color: #1976d2;
      font-size: 20px;
      margin-top: 2px;
    }
    
    .info-text {
      font-size: 14px;
      line-height: 1.4;
      color: #1565c0;
    }
  `]
})
export class RateDialogComponent {
  rateForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<RateDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: RateData
  ) {
    this.rateForm = this.fb.group({
      price: [data.price || null, [
        Validators.required, 
        Validators.min(0.01),
        Validators.max(9999.99)
      ]],
      startDate: [data.startDate || new Date(), Validators.required]
    });
  }

  onSave(): void {
    if (this.rateForm.valid) {
      const formValue = this.rateForm.value;
      const rate: RateData = {
        price: formValue.price,
        startDate: formValue.startDate,
        endDate: null // Toujours null pour un nouveau tarif (tarif actuel)
      };
      this.dialogRef.close(rate);
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}
