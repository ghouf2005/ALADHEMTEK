import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { ServiceService } from '../../../services/service.service';
import { TaskService } from '../../../services/task.service';
import { HttpClientModule } from '@angular/common/http';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';

import { RateDialogComponent, RateData } from './rate-dialog.component';
import { MaterialDialogComponent, MaterialData } from './material-dialog.component';

interface ServiceDto {
  id: number;
  name: string;
}

interface TaskRateDisplay {
  price: number;
  startDate: Date | null;
  endDate: Date | null;
}

@Component({
  selector: 'app-task-form',
  standalone: true,
  templateUrl: './task-form.component.html',
  styleUrls: ['./task-form.component.css'],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatTooltipModule,
    MatDialogModule,
    HttpClientModule,
    RouterModule
  ]
})
export class TaskFormComponent implements OnInit {
  taskForm: FormGroup;
  services: ServiceDto[] = [];

  rates: TaskRateDisplay[] = [];
  rateColumns = ['status', 'price', 'start', 'end', 'actions'];
  materials: MaterialData[] = [];
  materialColumns = ['name', 'quantity', 'actions'];
  selectedFile: File | null = null;
  imagePreview: string | ArrayBuffer | null = null;
  loading = false;

  constructor(
    private fb: FormBuilder,
    private dialog: MatDialog, 
    private serviceService: ServiceService,
    private taskService: TaskService, 
    private router: Router, 
    private route: ActivatedRoute
  ) {
    this.taskForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
      serviceId: [null, Validators.required],
      duration: [null, [Validators.required, Validators.min(1), Validators.max(999)]],
      description: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(500)]]
    });
  }

  ngOnInit(): void {
    this.loadServices();
    const serviceId = this.route.snapshot.paramMap.get('serviceId');
    if (serviceId) {
      this.taskForm.patchValue({ serviceId: +serviceId });
    }
  }

  loadServices(): void {
    this.serviceService.getAllServices().subscribe(data => {
      this.services = data;
    });
  }

  displayRate(): string {
    if (this.rates.length > 1) {
      return `${this.rates.length} tarifs ajoutés`;
    } else if (this.rates.length === 1) {
      return `${this.rates[0].price} €`;
    }
    return '';
  }

  openRateDialog(): void {
    const dialogRef = this.dialog.open(RateDialogComponent, {
      width: '450px',
      data: { 
        price: null, 
        startDate: new Date(), // Date par défaut = aujourd'hui
        endDate: null 
      } as RateData
    });

    dialogRef.afterClosed().subscribe((result: RateData | undefined) => {
      if (result && result.price != null && result.startDate != null) {
        // Ajouter le nouveau tarif avec les dates choisies
        this.rates.push({ 
          price: result.price, 
          startDate: result.startDate,
          endDate: result.endDate // Sera null pour un tarif actuel
        });
        this.rates = [...this.rates];
      }
    });
  }

  openMaterialDialog(): void {
    const dialogRef = this.dialog.open(MaterialDialogComponent, {
      width: '400px',
      data: { name: '', quantity: 1 } as MaterialData
    });

    dialogRef.afterClosed().subscribe((result: MaterialData | undefined) => {
      if (result && result.name && result.quantity > 0) {
        this.materials.push(result);
        this.materials = [...this.materials]; // Trigger change detection for the table
      }
    });
  }

  removeMaterial(index: number): void {
    this.materials.splice(index, 1);
    this.materials = [...this.materials]; // Trigger change detection
  }

  removeRate(index: number): void {
    this.rates.splice(index, 1);
    this.rates = [...this.rates]; // Trigger change detection
  }

  onFileSelected(event: any): void {
    this.selectedFile = event.target.files[0];
    if (this.selectedFile) {
      const reader = new FileReader();
      reader.onload = () => {
        this.imagePreview = reader.result;
      };
      reader.readAsDataURL(this.selectedFile);
    }
  }

  // Méthodes helper pour la validation
  getErrorMessage(fieldName: string): string {
    const field = this.taskForm.get(fieldName);
    if (field?.hasError('required')) {
      return `${this.getFieldLabel(fieldName)} est requis`;
    }
    if (field?.hasError('minlength')) {
      const requiredLength = field.errors?.['minlength']?.requiredLength;
      return `${this.getFieldLabel(fieldName)} doit contenir au moins ${requiredLength} caractères`;
    }
    if (field?.hasError('maxlength')) {
      const requiredLength = field.errors?.['maxlength']?.requiredLength;
      return `${this.getFieldLabel(fieldName)} ne peut pas dépasser ${requiredLength} caractères`;
    }
    if (field?.hasError('min')) {
      const min = field.errors?.['min']?.min;
      return `${this.getFieldLabel(fieldName)} doit être supérieur ou égal à ${min}`;
    }
    if (field?.hasError('max')) {
      const max = field.errors?.['max']?.max;
      return `${this.getFieldLabel(fieldName)} ne peut pas dépasser ${max}`;
    }
    return '';
  }

  private getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      'name': 'Le nom',
      'serviceId': 'Le service',
      'duration': 'La durée',
      'description': 'La description'
    };
    return labels[fieldName] || fieldName;
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.taskForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  save(): void {
    // Marquer tous les champs comme touchés pour afficher les erreurs
    this.taskForm.markAllAsTouched();
    
    // Vérifier la validité du formulaire
    if (this.taskForm.invalid) {
      console.error('Formulaire invalide');
      return;
    }

    // Vérifier qu'une image est sélectionnée
    if (!this.selectedFile) {
      console.error('Une image est requise');
      return;
    }

    this.loading = true;
    const formValue = this.taskForm.value;
    
    const taskDto = {
      name: formValue.name,
      description: formValue.description,
      duration: formValue.duration,
      serviceId: formValue.serviceId,
      rates: this.rates.map(r => ({ 
        price: r.price, 
        startDate: r.startDate ? (r.startDate instanceof Date ? r.startDate.toISOString().split('T')[0] : r.startDate) : null,
        endDate: r.endDate ? (r.endDate instanceof Date ? r.endDate.toISOString().split('T')[0] : r.endDate) : null
      })),
      materials: this.materials.map(m => ({
        id: m.id,
        name: m.name,
        quantity: m.quantity
      }))
    };

    this.taskService.createTask(taskDto, this.selectedFile).subscribe({
      next: (response) => {
        console.log('Tâche créée avec succès', response);
        this.loading = false;
        // Redirection vers la page de gestion des tâches
        this.router.navigate(['/admin/task-management']);
      },
      error: (error) => {
        console.error('Erreur lors de la création de la tâche', error);
        this.loading = false;
      }
    });
  }
}
