import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTableModule } from '@angular/material/table';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { TaskService } from '../../../services/task.service';
import { ServiceService } from '../../../services/service.service';
import { RateService } from '../../../services/rate.service';
import { MaterialService } from '../../../services/material.service';
import { RateDialogComponent } from '../task/rate-dialog.component';
import { MaterialDialogComponent } from '../task/material-dialog.component';

@Component({
  selector: 'app-task-edit-dialog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatTabsModule,
    MatTableModule,
    MatSnackBarModule,
    MatTooltipModule,
    MatCardModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './task-edit-dialog.component.html',
  styleUrls: ['./task-edit-dialog.component.css']
})
export class TaskEditDialogComponent implements OnInit {
  taskForm: FormGroup;
  services: any[] = [];
  rates: any[] = [];
  materials: any[] = [];
  loading = false;
  selectedFile: File | null = null;
  imagePreview: string | null = null;

  // Colonnes pour les tableaux
  rateColumns = ['status', 'price', 'start', 'end', 'actions'];
  materialColumns = ['name', 'quantity', 'actions'];

  constructor(
    private fb: FormBuilder,
    private taskService: TaskService,
    private serviceService: ServiceService,
    private rateService: RateService,
    private materialService: MaterialService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog,
    public dialogRef: MatDialogRef<TaskEditDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    this.taskForm = this.fb.group({
      id: [data.task?.id],
      name: [data.task?.name || '', [Validators.required, Validators.minLength(3)]],
      description: [data.task?.description || ''],
      duration: [data.task?.duration || null, [Validators.required, Validators.min(1)]],
      serviceId: [data.task?.serviceId || null, Validators.required],
      imageName: [data.task?.imageName || '']
    });

    this.rates = data.task?.rates || [];
    this.materials = data.task?.materials || [];
    
    if (data.task?.imageName) {
      this.imagePreview = this.getImageUrl(data.task.imageName);
    }
  }

  ngOnInit(): void {
    this.loadServices();
  }

  loadServices(): void {
    this.serviceService.getAllServices().subscribe({
      next: (services: any) => {
        this.services = services;
      },
      error: (error: any) => {
        console.error('Erreur lors du chargement des services:', error);
        this.snackBar.open('Erreur lors du chargement des services', 'Fermer', { duration: 3000 });
      }
    });
  }

  getImageUrl(imageName: string): string {
    if (!imageName) return '';
    
    // Supprimer le préfixe "tasks/" si il existe
    const cleanImageName = imageName.startsWith('tasks/') ? imageName.substring(6) : imageName;
    
    return `http://localhost:8080/api/tasks/uploads/${cleanImageName}`;
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
      
      // Créer un aperçu de l'image
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.imagePreview = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }



  deleteRate(index: number): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce tarif ?')) {
      const rate = this.rates[index];
      
      if (rate.id && !rate.isNew) {
        // Supprimer du backend si ce n'est pas un nouveau tarif
        this.rateService.deleteRate(rate.id).subscribe({
          next: () => {
            this.rates.splice(index, 1);
            this.rates = [...this.rates];
            this.snackBar.open('Tarif supprimé avec succès', 'Fermer', { duration: 2000 });
          },
          error: (error: any) => {
            console.error('Erreur lors de la suppression du tarif:', error);
            this.snackBar.open('Erreur lors de la suppression', 'Fermer', { duration: 3000 });
          }
        });
      } else {
        // Supprimer localement
        this.rates.splice(index, 1);
        this.rates = [...this.rates];
      }
    }
  }

  // Gestion des tarifs
  addRate(): void {
    const dialogRef = this.dialog.open(RateDialogComponent, {
      width: '450px',
      data: { 
        price: null, 
        startDate: new Date(), // Date par défaut = aujourd'hui
        endDate: null 
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && result.price != null && result.startDate != null) {
        // Ajouter le nouveau tarif avec les dates choisies
        this.rates.push({ 
          price: result.price, 
          startDate: result.startDate,
          endDate: result.endDate, // Sera null pour un tarif actuel
          isNew: true
        });
        this.snackBar.open('Tarif ajouté', 'Fermer', { duration: 2000 });
      }
    });
  }

  editRate(rate: any, index: number): void {
    const dialogRef = this.dialog.open(RateDialogComponent, {
      width: '500px',
      data: { rate: rate }
    });

    dialogRef.afterClosed().subscribe((result: any) => {
      if (result) {
        this.rates[index] = { ...rate, ...result, isModified: true };
        this.rates = [...this.rates];
      }
    });
  }

  // Gestion des matériaux
  addMaterial(): void {
    const dialogRef = this.dialog.open(MaterialDialogComponent, {
      width: '450px',
      data: { material: null }
    });

    dialogRef.afterClosed().subscribe((result: any) => {
      if (result) {
        const newMaterial = {
          ...result,
          isNew: true
        };
        this.materials = [...this.materials, newMaterial];
      }
    });
  }

  editMaterial(material: any, index: number): void {
    const dialogRef = this.dialog.open(MaterialDialogComponent, {
      width: '450px',
      data: { material: material }
    });

    dialogRef.afterClosed().subscribe((result: any) => {
      if (result) {
        this.materials[index] = { ...material, ...result, isModified: true };
        this.materials = [...this.materials];
      }
    });
  }

  deleteMaterial(index: number): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce matériau ?')) {
      const material = this.materials[index];
      
      if (material.id && !material.isNew) {
        // Supprimer du backend si ce n'est pas un nouveau matériau
        this.materialService.deleteMaterial(material.id).subscribe({
          next: () => {
            this.materials.splice(index, 1);
            this.materials = [...this.materials];
            this.snackBar.open('Matériau supprimé avec succès', 'Fermer', { duration: 2000 });
          },
          error: (error: any) => {
            console.error('Erreur lors de la suppression du matériau:', error);
            this.snackBar.open('Erreur lors de la suppression', 'Fermer', { duration: 3000 });
          }
        });
      } else {
        // Supprimer localement
        this.materials.splice(index, 1);
        this.materials = [...this.materials];
      }
    }
  }

  getServiceName(serviceId: number): string {
    const service = this.services.find(s => s.id === serviceId);
    return service ? service.name : 'Service inconnu';
  }

  formatPrice(price: number): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR'
    }).format(price || 0);
  }

  formatDuration(duration: number): string {
    if (!duration) return '0 min';
    if (duration < 60) return `${duration} min`;
    const hours = Math.floor(duration / 60);
    const minutes = duration % 60;
    return minutes > 0 ? `${hours}h ${minutes}min` : `${hours}h`;
  }

  onSave(): void {
    if (this.taskForm.valid) {
      this.loading = true;
      const formData = this.taskForm.value;
      
      // Préparer les données pour la sauvegarde (sans les matériaux et tarifs)
      const taskData = {
        ...formData
      };

      if (taskData.id) {
        // Mise à jour de la tâche d'abord
        this.taskService.updateTask(taskData.id, taskData).subscribe({
          next: (response: any) => {
            // Si une nouvelle image est sélectionnée, la mettre à jour séparément
            if (this.selectedFile) {
              this.taskService.updateTaskImage(taskData.id, this.selectedFile).subscribe({
                next: (imageResponse) => {
                  // Ensuite, traiter les nouveaux matériaux et tarifs
                  this.saveNewMaterialsAndRates(taskData.id).then(() => {
                    this.loading = false;
                    this.dialogRef.close(imageResponse);
                  }).catch((error: any) => {
                    console.error('Erreur lors de la sauvegarde des matériaux/tarifs:', error);
                    this.snackBar.open('Erreur lors de la sauvegarde', 'Fermer', { duration: 3000 });
                    this.loading = false;
                  });
                },
                error: (error) => {
                  console.error('Erreur lors de la mise à jour de l\'image:', error);
                  this.snackBar.open('Erreur lors de la mise à jour de l\'image', 'Fermer', { duration: 3000 });
                  this.loading = false;
                }
              });
            } else {
              // Pas d'image à mettre à jour, traiter directement les matériaux et tarifs
              this.saveNewMaterialsAndRates(taskData.id).then(() => {
                this.loading = false;
                this.dialogRef.close(response);
              }).catch((error: any) => {
                console.error('Erreur lors de la sauvegarde des matériaux/tarifs:', error);
                this.snackBar.open('Erreur lors de la sauvegarde', 'Fermer', { duration: 3000 });
                this.loading = false;
              });
            }
          },
          error: (error) => {
            console.error('Erreur lors de la mise à jour:', error);
            this.snackBar.open('Erreur lors de la mise à jour', 'Fermer', { duration: 3000 });
            this.loading = false;
          }
        });
      } else {
        // Création (nécessite une image)
        if (!this.selectedFile) {
          this.snackBar.open('Une image est requise pour créer une tâche', 'Fermer', { duration: 3000 });
          this.loading = false;
          return;
        }

        this.taskService.createTask(taskData, this.selectedFile).subscribe({
          next: (response: any) => {
            // Après création, sauvegarder les matériaux et tarifs
            if (response && response.id) {
              this.saveNewMaterialsAndRates(response.id).then(() => {
                this.loading = false;
                this.dialogRef.close(response);
              }).catch((error: any) => {
                console.error('Erreur lors de la sauvegarde des matériaux/tarifs:', error);
                this.snackBar.open('Tâche créée mais erreur lors de la sauvegarde des matériaux/tarifs', 'Fermer', { duration: 3000 });
                this.loading = false;
                this.dialogRef.close(response);
              });
            } else {
              this.loading = false;
              this.dialogRef.close(response);
            }
          },
          error: (error) => {
            console.error('Erreur lors de la création:', error);
            this.snackBar.open('Erreur lors de la création', 'Fermer', { duration: 3000 });
            this.loading = false;
          }
        });
      }
    } else {
      // Marquer tous les champs comme touchés pour afficher les erreurs
      Object.keys(this.taskForm.controls).forEach(key => {
        this.taskForm.get(key)?.markAsTouched();
      });
      this.snackBar.open('Veuillez corriger les erreurs du formulaire', 'Fermer', { duration: 3000 });
    }
  }

  private async saveNewMaterialsAndRates(taskId: number): Promise<void> {
    const promises: Promise<any>[] = [];

    // Sauvegarder les nouveaux matériaux
    const newMaterials = this.materials.filter(m => m.isNew && m.name && m.quantity > 0);
    for (const material of newMaterials) {
      const materialData = {
        name: material.name,
        quantity: material.quantity
      };
      promises.push(this.materialService.addMaterialToTask(taskId, materialData).toPromise());
    }

    // Mettre à jour les matériaux modifiés
    const modifiedMaterials = this.materials.filter(m => !m.isNew && m.isModified && m.id && m.name && m.quantity > 0);
    for (const material of modifiedMaterials) {
      const materialData = {
        id: material.id,
        name: material.name,
        quantity: material.quantity
      };
      promises.push(this.materialService.updateMaterial(material.id, materialData).toPromise());
    }

    // Sauvegarder les nouveaux tarifs
    const newRates = this.rates.filter(r => r.isNew && r.price > 0);
    for (const rate of newRates) {
      const rateData = {
        price: rate.price,
        startDate: rate.startDate,
        endDate: rate.endDate
      };
      promises.push(this.rateService.addRateToTask(taskId, rateData).toPromise());
    }

    // Mettre à jour les tarifs modifiés
    const modifiedRates = this.rates.filter(r => !r.isNew && r.isModified && r.id && r.price > 0);
    for (const rate of modifiedRates) {
      const rateData = {
        price: rate.price,
        startDate: rate.startDate,
        endDate: rate.endDate
      };
      promises.push(this.rateService.updateRate(rate.id, rateData).toPromise());
    }

    // Attendre que toutes les promesses se terminent
    if (promises.length > 0) {
      await Promise.all(promises);
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  // Getters pour les erreurs de validation
  get nameError(): string {
    const control = this.taskForm.get('name');
    if (control?.hasError('required')) return 'Le nom est requis';
    if (control?.hasError('minlength')) return 'Le nom doit contenir au moins 3 caractères';
    return '';
  }

  get durationError(): string {
    const control = this.taskForm.get('duration');
    if (control?.hasError('required')) return 'La durée est requise';
    if (control?.hasError('min')) return 'La durée doit être supérieure à 0';
    return '';
  }

  get serviceError(): string {
    const control = this.taskForm.get('serviceId');
    if (control?.hasError('required')) return 'Le service est requis';
    return '';
  }
}
