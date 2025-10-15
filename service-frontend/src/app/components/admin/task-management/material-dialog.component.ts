import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { CommonModule } from '@angular/common';
import { AdminService } from '../../../services/admin.service';

@Component({
  selector: 'app-material-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatIconModule,
    MatTooltipModule
  ],
  template: `
    <div class="material-dialog">
      <h2 mat-dialog-title>
        <mat-icon>build</mat-icon>
        {{ data.material?.id ? 'Modifier le matériau' : 'Ajouter un matériau' }}
      </h2>

      <mat-dialog-content>
        <form [formGroup]="materialForm" class="material-form">
          <!-- Dropdown des matériaux existants ou champ pour nouveau matériau -->
          <div class="material-name-section">
            <mat-form-field appearance="outline" class="full-width" *ngIf="!isAddingNew">
              <mat-label>Sélectionner un matériau existant</mat-label>
              <mat-select formControlName="selectedMaterial" (selectionChange)="onMaterialSelected($event)">
                <mat-option value="">-- Sélectionner un matériau --</mat-option>
                <mat-option *ngFor="let materialName of existingMaterials" [value]="materialName">
                  {{ materialName }}
                </mat-option>
              </mat-select>
              <mat-hint>Choisissez un matériau existant ou cliquez sur + pour en créer un nouveau</mat-hint>
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width" *ngIf="isAddingNew">
              <mat-label>Nom du nouveau matériau</mat-label>
              <input matInput 
                     formControlName="name" 
                     placeholder="Ex: Vis inox, Plaque acier..."
                     maxlength="50">
              <mat-hint align="end">{{ materialForm.get('name')?.value?.length || 0 }}/50</mat-hint>
              <mat-error *ngIf="materialForm.get('name')?.hasError('required')">
                Le nom est requis
              </mat-error>
              <mat-error *ngIf="materialForm.get('name')?.hasError('minlength')">
                Le nom doit contenir au moins 2 caractères
              </mat-error>
            </mat-form-field>

            <!-- Bouton pour basculer entre sélection et création -->
            <button type="button" 
                    mat-icon-button 
                    color="primary"
                    (click)="toggleAddNew()"
                    [matTooltip]="isAddingNew ? 'Sélectionner un matériau existant' : 'Créer un nouveau matériau'"
                    class="toggle-button">
              <mat-icon>{{ isAddingNew ? 'list' : 'add' }}</mat-icon>
            </button>
          </div>

          <!-- Champ quantité -->
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Quantité</mat-label>
            <input matInput 
                   type="number" 
                   formControlName="quantity" 
                   placeholder="Ex: 5"
                   min="1" 
                   max="999">
            <mat-hint>Quantité nécessaire (1-999)</mat-hint>
            <mat-error *ngIf="materialForm.get('quantity')?.hasError('required')">
              La quantité est requise
            </mat-error>
            <mat-error *ngIf="materialForm.get('quantity')?.hasError('min')">
              La quantité doit être d'au moins 1
            </mat-error>
            <mat-error *ngIf="materialForm.get('quantity')?.hasError('max')">
              La quantité ne peut pas dépasser 999
            </mat-error>
          </mat-form-field>
        </form>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button (click)="onCancel()">Annuler</button>
        <button mat-raised-button 
                color="primary" 
                (click)="onSave()"
                [disabled]="!materialForm.valid || isLoading">
          <mat-icon *ngIf="isLoading">hourglass_empty</mat-icon>
          <mat-icon *ngIf="!isLoading">{{ data.material?.id ? 'save' : 'add' }}</mat-icon>
          {{ data.material?.id ? 'Modifier' : 'Ajouter' }}
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .material-dialog {
      min-width: 500px;
      max-width: 600px;
    }
    
    .material-form {
      display: flex;
      flex-direction: column;
      gap: 20px;
      padding: 20px 0;
    }
    
    .material-name-section {
      display: flex;
      align-items: flex-start;
      gap: 12px;
    }
    
    .full-width {
      flex: 1;
    }
    
    .toggle-button {
      margin-top: 8px;
      flex-shrink: 0;
    }
    
    h2[mat-dialog-title] {
      display: flex;
      align-items: center;
      gap: 8px;
      margin: 0;
      padding: 0;
    }
    
    mat-dialog-actions {
      padding: 16px 0 0 0;
    }
  `]
})
export class MaterialDialogComponent implements OnInit {
  materialForm: FormGroup;
  existingMaterials: string[] = [];
  isAddingNew = false;
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<MaterialDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private adminService: AdminService
  ) {
    this.materialForm = this.fb.group({
      id: [data.material?.id],
      selectedMaterial: [''],
      name: [data.material?.name || '', [
        Validators.required, 
        Validators.minLength(2),
        Validators.maxLength(50)
      ]],
      quantity: [data.material?.quantity || null, [
        Validators.required, 
        Validators.min(1),
        Validators.max(999)
      ]]
    });

    // Si on modifie un matériau existant, on passe en mode création
    if (data.material?.id) {
      this.isAddingNew = true;
    }
  }

  onSave(): void {
    if (this.materialForm.valid) {
      this.dialogRef.close(this.materialForm.value);
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  ngOnInit(): void {
    this.loadExistingMaterials();
  }

  loadExistingMaterials(): void {
    this.isLoading = true;
    this.adminService.getDistinctMaterialNames().subscribe({
      next: (materials) => {
        this.existingMaterials = materials || [];
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Erreur lors du chargement des matériaux:', error);
        this.existingMaterials = [];
        this.isLoading = false;
      }
    });
  }

  toggleAddNew(): void {
    this.isAddingNew = !this.isAddingNew;
    
    if (this.isAddingNew) {
      // Passer en mode création - vider la sélection
      this.materialForm.patchValue({ selectedMaterial: '' });
    } else {
      // Passer en mode sélection - vider le nom
      this.materialForm.patchValue({ name: '' });
    }
  }

  onMaterialSelected(event: any): void {
    const selectedName = event.value;
    if (selectedName) {
      // Mettre à jour le champ nom avec le matériau sélectionné
      this.materialForm.patchValue({ name: selectedName });
    }
  }
}
