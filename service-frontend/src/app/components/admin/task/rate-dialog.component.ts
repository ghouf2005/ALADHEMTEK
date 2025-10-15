import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';

export interface RateData {
  price: number | null;
  startDate: Date | null;
  endDate: Date | null;
}

@Component({
  selector: 'app-rate-dialog',
  standalone: true,
  templateUrl: './rate-dialog.component.html',
  styles: [`
    .dialog-content {
      display: flex;
      flex-direction: column;
      gap: 1rem;
      padding-top: 1rem;
    }
    .full-width {
      width: 100%;
    }
    .info-text {
      background-color: #e3f2fd;
      border: 1px solid #2196f3;
      border-radius: 4px;
      padding: 12px;
      margin-bottom: 16px;
      font-size: 14px;
      color: #1976d2;
    }
  `],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatDialogModule
  ]
})
export class RateDialogComponent {
  rateForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<RateDialogComponent, RateData>,
    @Inject(MAT_DIALOG_DATA) public data: RateData
  ) {
    this.rateForm = this.fb.group({
      price: [data.price, [Validators.required, Validators.min(0.01), Validators.max(9999.99)]],
      startDate: [data.startDate || new Date(), [Validators.required]]
      // endDate sera toujours null pour un nouveau tarif (tarif actuel)
    });
  }

  onSave(): void {
    if (this.rateForm.valid) {
      const formValue = this.rateForm.value;
      const rate: RateData = {
        price: formValue.price,
        startDate: formValue.startDate,
        endDate: null // Le nouveau tarif sera toujours actuel (pas de date de fin)
      };
      this.dialogRef.close(rate);
    } else {
      // Marquer tous les champs comme touchés pour afficher les erreurs
      this.rateForm.markAllAsTouched();
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  // Méthodes helper pour la validation
  getErrorMessage(fieldName: string): string {
    const field = this.rateForm.get(fieldName);
    if (field?.hasError('required')) {
      if (fieldName === 'price') {
        return 'Le prix est requis';
      }
      if (fieldName === 'startDate') {
        return 'La date de début est requise';
      }
      return 'Ce champ est requis';
    }
    if (field?.hasError('min')) {
      return 'Le prix doit être supérieur à 0,01 €';
    }
    if (field?.hasError('max')) {
      return 'Le prix ne peut pas dépasser 9999,99 €';
    }
    return '';
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.rateForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }
}
