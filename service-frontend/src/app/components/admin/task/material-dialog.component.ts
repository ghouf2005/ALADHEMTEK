import { Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { CommonModule } from '@angular/common';
import { MaterialService } from '../../../services/material.service';

export interface MaterialData {
  id?: number;
  name: string;
  quantity: number;
  isNew?: boolean;
  isModified?: boolean;
}

@Component({
  selector: 'app-material-dialog',
  template: `
    <h1 mat-dialog-title>{{data.id ? 'Modifier' : 'Ajouter'}} un matériau</h1>
    <div mat-dialog-content>
      <form [formGroup]="materialForm">
        <!-- Sélection ou saisie du nom -->
        <div class="material-name-section">
          <mat-form-field appearance="outline" class="material-select">
            <mat-label>Nom du matériau</mat-label>
            <mat-select formControlName="selectedMaterial" (selectionChange)="onMaterialSelect($event.value)">
              <mat-option value="">-- Sélectionner un matériau existant --</mat-option>
              <mat-option *ngFor="let materialName of existingMaterials" [value]="materialName">
                {{materialName}}
              </mat-option>
            </mat-select>
          </mat-form-field>
          
          <button mat-icon-button 
                  type="button"
                  color="primary" 
                  (click)="toggleNewMaterial()" 
                  matTooltip="{{showNewMaterialInput ? 'Sélectionner un matériau existant' : 'Ajouter un nouveau matériau'}}">
            <mat-icon>{{showNewMaterialInput ? 'list' : 'add'}}</mat-icon>
          </button>
        </div>

        <!-- Champ de saisie pour nouveau matériau -->
        <mat-form-field *ngIf="showNewMaterialInput" appearance="outline" class="full-width">
          <mat-label>Nouveau matériau</mat-label>
          <input matInput formControlName="newMaterialName" placeholder="Ex: Vis, Écrou, Tuyau...">
          <mat-error *ngIf="materialForm.get('newMaterialName')?.hasError('required')">
            Le nom du matériau est requis
          </mat-error>
          <mat-error *ngIf="materialForm.get('newMaterialName')?.hasError('minlength')">
            Le nom doit contenir au moins 2 caractères
          </mat-error>
          <mat-error *ngIf="materialForm.get('newMaterialName')?.hasError('maxlength')">
            Le nom ne peut pas dépasser 50 caractères
          </mat-error>
        </mat-form-field>

        <!-- Quantité -->
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Quantité</mat-label>
          <input matInput type="number" formControlName="quantity" min="1" max="999" step="1">
          <mat-error *ngIf="materialForm.get('quantity')?.hasError('required')">
            La quantité est requise
          </mat-error>
          <mat-error *ngIf="materialForm.get('quantity')?.hasError('min')">
            La quantité doit être supérieure à 0
          </mat-error>
          <mat-error *ngIf="materialForm.get('quantity')?.hasError('max')">
            La quantité ne peut pas dépasser 999
          </mat-error>
        </mat-form-field>
      </form>
    </div>
    <div mat-dialog-actions align="end">
      <button mat-button (click)="onNoClick()">Annuler</button>
      <button mat-raised-button 
              color="primary" 
              (click)="onSave()" 
              [disabled]="!materialForm.valid">
        {{data.id ? 'Modifier' : 'Ajouter'}}
      </button>
    </div>
  `,
  styles: [`
    .full-width { 
      width: 100%; 
    }
    
    .material-name-section {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      margin-bottom: 16px;
    }
    
    .material-select {
      flex: 1;
    }
    
    div[mat-dialog-content] {
      display: flex;
      flex-direction: column;
      padding-top: 1rem;
      gap: 0.5rem;
      min-width: 400px;
    }
    
    mat-form-field {
      margin-bottom: 8px;
    }
    
    .add-material-btn {
      margin-top: 8px;
    }
  `],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatIconModule,
    MatTooltipModule,
    MatDialogModule
  ]
})
export class MaterialDialogComponent implements OnInit {
  materialForm: FormGroup;
  existingMaterials: string[] = [];
  showNewMaterialInput = false;

  constructor(
    public dialogRef: MatDialogRef<MaterialDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: MaterialData,
    private fb: FormBuilder,
    private materialService: MaterialService
  ) {
    this.materialForm = this.fb.group({
      selectedMaterial: [''],
      newMaterialName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      quantity: [this.data.quantity || 1, [Validators.required, Validators.min(1), Validators.max(999)]]
    });
  }

  ngOnInit(): void {
    this.loadExistingMaterials();
    
    // Si on modifie un matériau existant
    if (this.data.id && this.data.name) {
      this.materialForm.patchValue({
        selectedMaterial: this.data.name,
        quantity: this.data.quantity
      });
    }
  }

  loadExistingMaterials(): void {
    this.materialService.getDistinctMaterialNames().subscribe({
      next: (materials) => {
        this.existingMaterials = materials;
      },
      error: (error) => {
        console.error('Erreur lors du chargement des matériaux:', error);
      }
    });
  }

  onMaterialSelect(selectedMaterial: string): void {
    if (selectedMaterial) {
      this.showNewMaterialInput = false;
      this.materialForm.get('newMaterialName')?.clearValidators();
      this.materialForm.get('newMaterialName')?.updateValueAndValidity();
    }
  }

  toggleNewMaterial(): void {
    this.showNewMaterialInput = !this.showNewMaterialInput;
    
    if (this.showNewMaterialInput) {
      // Mode nouveau matériau
      this.materialForm.get('selectedMaterial')?.setValue('');
      this.materialForm.get('newMaterialName')?.setValidators([Validators.required, Validators.minLength(2), Validators.maxLength(50)]);
    } else {
      // Mode sélection
      this.materialForm.get('newMaterialName')?.setValue('');
      this.materialForm.get('newMaterialName')?.clearValidators();
    }
    this.materialForm.get('newMaterialName')?.updateValueAndValidity();
  }

  onSave(): void {
    if (this.materialForm.valid) {
      const formValue = this.materialForm.value;
      
      // Déterminer le nom du matériau
      let materialName = '';
      if (this.showNewMaterialInput && formValue.newMaterialName) {
        materialName = formValue.newMaterialName.trim();
      } else if (formValue.selectedMaterial) {
        materialName = formValue.selectedMaterial;
      }
      
      if (materialName && formValue.quantity > 0) {
        const result: MaterialData = {
          id: this.data.id,
          name: materialName,
          quantity: formValue.quantity,
          isNew: !this.data.id,
          isModified: !!this.data.id
        };
        
        this.dialogRef.close(result);
      }
    }
  }

  onNoClick(): void {
    this.dialogRef.close();
  }
}
