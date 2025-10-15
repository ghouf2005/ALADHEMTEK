import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatSliderModule } from '@angular/material/slider';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatMenuModule } from '@angular/material/menu';
import { MatTableModule } from '@angular/material/table';
import { MatDividerModule } from '@angular/material/divider';
import { RouterModule } from '@angular/router';

import { TaskService } from '../../../services/task.service';
import { ServiceService } from '../../../services/service.service';
import { TaskEditDialogComponent } from './task-edit-dialog.component';
import { MaterialDialogComponent } from '../task/material-dialog.component';

interface TaskStats {
  totalTasks: number;
  averagePrice: number;
  averageDuration: number;
  totalServices: number;
  tasksWithMaterials: number;
  tasksWithMultipleRates: number;
}

interface TaskFilters {
  searchTerm: string;
  serviceId?: number;
  priceRange: { min: number; max: number };
  durationRange: { min: number; max: number };
  hasMaterials: boolean | null;
  hasMultipleRates: boolean | null;
}

@Component({
  selector: 'app-task-management',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatChipsModule,
    MatTooltipModule,
    MatDialogModule,
    MatSnackBarModule,
    MatSliderModule,
    MatCheckboxModule,
    MatProgressSpinnerModule,
    MatMenuModule,
    MatTableModule,
    MatDividerModule,
    RouterModule
  ],
  templateUrl: './task-management.component.html',
  styleUrls: ['./task-management.component.css']
})
export class TaskManagementComponent implements OnInit {
  // Données 
  tasks: any[] = [];
  services: any[] = [];
  filteredTasks: any[] = [];
  paginatedTasks: any[] = [];
  loading = false;

  // Pagination personnalisée
  currentPage = 1;
  pageSize = 10;
  totalPages = 1;
  pageSizeOptions = [5, 10, 20, 50];

  // Statistiques
  stats: TaskStats = {
    totalTasks: 0,
    averagePrice: 0,
    averageDuration: 0,
    totalServices: 0,
    tasksWithMaterials: 0,
    tasksWithMultipleRates: 0
  };

  // Filtres
  filters: TaskFilters = {
    searchTerm: '',
    serviceId: undefined,
    priceRange: { min: 0, max: 1000 },
    durationRange: { min: 0, max: 480 },
    hasMaterials: null,
    hasMultipleRates: null
  };

  // Configuration de l'affichage
  displayedColumns = ['image', 'name', 'service', 'duration', 'price', 'materials', 'actions'];
  
  // Référence Math pour le template
  Math = Math;

  constructor(
    private taskService: TaskService,
    private serviceService: ServiceService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadData();
  }



  loadData(): void {
    this.loading = true;
    Promise.all([
      this.taskService.getAllTasks().toPromise(),
      this.serviceService.getAllServices().toPromise()
    ]).then(([tasks, services]) => {
      this.tasks = tasks || [];
      this.services = services || [];
      this.calculateStats();
      this.applyFilters();
      console.log('Données chargées:', this.tasks.length, 'tâches');
      console.log('Pagination:', this.currentPage, '/', this.totalPages);
      this.loading = false;
    }).catch(error => {
      console.error('Erreur lors du chargement des données:', error);
      this.snackBar.open('Erreur lors du chargement des données', 'Fermer', { duration: 3000 });
      this.loading = false;
    });
  }

  calculateStats(): void {
    const tasks = this.tasks;
    this.stats.totalTasks = tasks.length;
    this.stats.totalServices = new Set(tasks.map(t => t.serviceId)).size;
    this.stats.tasksWithMaterials = tasks.filter(t => t.materials && t.materials.length > 0).length;
    this.stats.tasksWithMultipleRates = tasks.filter(t => t.rates && t.rates.length > 1).length;
    
    if (tasks.length > 0) {
      const totalDuration = tasks.reduce((sum, t) => sum + (t.duration || 0), 0);
      this.stats.averageDuration = Math.round(totalDuration / tasks.length);
      
      const prices = tasks.map(t => this.getCurrentPriceValue(t)).filter(p => p > 0);
      if (prices.length > 0) {
        this.stats.averagePrice = Math.round(prices.reduce((sum, p) => sum + p, 0) / prices.length);
      }
    }
  }

  applyFilters(): void {
    let filtered = [...this.tasks];

    // Filtre par terme de recherche
    if (this.filters.searchTerm) {
      const term = this.filters.searchTerm.toLowerCase();
      filtered = filtered.filter(task => 
        task.name.toLowerCase().includes(term) ||
        task.description?.toLowerCase().includes(term) ||
        this.getServiceName(task.serviceId).toLowerCase().includes(term)
      );
    }

    // Filtre par service
    if (this.filters.serviceId) {
      filtered = filtered.filter(task => task.serviceId === this.filters.serviceId);
    }

    // Filtre par prix
    filtered = filtered.filter(task => {
      const price = this.getCurrentPriceValue(task);
      return price >= this.filters.priceRange.min && price <= this.filters.priceRange.max;
    });

    // Filtre par durée
    filtered = filtered.filter(task => {
      const duration = task.duration || 0;
      return duration >= this.filters.durationRange.min && duration <= this.filters.durationRange.max;
    });

    // Filtre par matériaux
    if (this.filters.hasMaterials !== null) {
      filtered = filtered.filter(task => {
        const hasMaterials = task.materials && task.materials.length > 0;
        return this.filters.hasMaterials ? hasMaterials : !hasMaterials;
      });
    }

    // Filtre par tarifs multiples
    if (this.filters.hasMultipleRates !== null) {
      filtered = filtered.filter(task => {
        const hasMultipleRates = task.rates && task.rates.length > 1;
        return this.filters.hasMultipleRates ? hasMultipleRates : !hasMultipleRates;
      });
    }

    this.filteredTasks = filtered;
    this.updatePagination();
  }

  // Méthodes utilitaires
  getCurrentPrice(task: any): string {
    const price = this.getCurrentPriceValue(task);
    return price > 0 ? this.formatPrice(price) : 'Prix non défini';
  }

  getCurrentPriceValue(task: any): number {
    if (!task.rates || task.rates.length === 0) {
      return 0;
    }
    
    const now = new Date();
    const activeRates = task.rates.filter((rate: any) => {
      const startDate = rate.startDate ? new Date(rate.startDate) : null;
      const endDate = rate.endDate ? new Date(rate.endDate) : null;
      
      return (!startDate || startDate <= now) && (!endDate || endDate >= now);
    });
    
    return activeRates.length > 0 ? activeRates[0].price : task.rates[0].price || 0;
  }

  getServiceName(serviceId: number): string {
    const service = this.services.find(s => s.id === serviceId);
    return service ? service.name : 'Service inconnu';
  }

  getTaskIcon(task: any): string {
    // Retourne une icône basée sur le nom du service ou de la tâche
    const serviceName = this.getServiceName(task.serviceId).toLowerCase();
    if (serviceName.includes('plomberie')) return 'plumbing';
    if (serviceName.includes('électricité')) return 'electrical_services';
    if (serviceName.includes('nettoyage')) return 'cleaning_services';
    if (serviceName.includes('jardinage')) return 'grass';
    return 'build';
  }

  getImageUrl(imageName: string): string {
    if (!imageName) return 'assets/images/default-task.jpg';
    
    // Supprimer le préfixe "tasks/" si il existe
    const cleanImageName = imageName.startsWith('tasks/') ? imageName.substring(6) : imageName;
    
    return `http://localhost:8080/api/tasks/uploads/${cleanImageName}`;
  }

  formatPrice(price: number): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR'
    }).format(price);
  }

  formatDuration(duration: number): string {
    if (duration < 60) return `${duration} min`;
    const hours = Math.floor(duration / 60);
    const minutes = duration % 60;
    return minutes > 0 ? `${hours}h ${minutes}min` : `${hours}h`;
  }

  // Actions sur les tâches
  editTask(task: any): void {
    const dialogRef = this.dialog.open(TaskEditDialogComponent, {
      width: '600px',
      data: { task: { ...task } }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadData();
        this.snackBar.open('Tâche modifiée avec succès', 'Fermer', { duration: 3000 });
      }
    });
  }

  manageRates(task: any): void {
    // Ouvrir le dialog d'édition avec l'onglet tarifs sélectionné
    const dialogRef = this.dialog.open(TaskEditDialogComponent, {
      width: '800px',
      data: { task: task, selectedTab: 1 } // Tab index 1 pour les tarifs
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadData();
        this.snackBar.open('Tarifs mis à jour avec succès', 'Fermer', { duration: 3000 });
      }
    });
  }

  manageMaterials(task: any): void {
    // Ouvrir le dialog d'édition avec l'onglet matériaux sélectionné
    const dialogRef = this.dialog.open(TaskEditDialogComponent, {
      width: '900px',
      data: { task: task, selectedTab: 2 } // Tab index 2 pour les matériaux
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadData();
        this.snackBar.open('Matériaux mis à jour avec succès', 'Fermer', { duration: 3000 });
      }
    });
  }

  deleteTask(task: any): void {
    if (confirm(`Êtes-vous sûr de vouloir supprimer la tâche "${task.name}" ?`)) {
      this.taskService.deleteTask(task.id).subscribe({
        next: () => {
          this.loadData();
          this.snackBar.open('Tâche supprimée avec succès', 'Fermer', { duration: 3000 });
        },
        error: (error: any) => {
          console.error('Erreur lors de la suppression:', error);
          this.snackBar.open('Erreur lors de la suppression', 'Fermer', { duration: 3000 });
        }
      });
    }
  }

  duplicateTask(task: any): void {
    const duplicatedTask = {
      ...task,
      name: `${task.name} (Copie)`,
      id: undefined
    };

    // Ouvrir le dialog d'édition avec la tâche dupliquée
    this.editTask(duplicatedTask);
  }

  // Actions en lot
  exportTasks(): void {
    const csvData = this.filteredTasks.map(task => ({
      'Nom': task.name,
      'Description': task.description || '',
      'Service': this.getServiceName(task.serviceId),
      'Durée (min)': task.duration || 0,
      'Prix': this.getCurrentPrice(task),
      'Matériaux': task.materials?.length || 0
    }));

    const csvContent = this.convertToCSV(csvData);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `taches_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    this.snackBar.open('Export terminé', 'Fermer', { duration: 3000 });
  }

  private convertToCSV(data: any[]): string {
    if (data.length === 0) return '';
    
    const headers = Object.keys(data[0]);
    const csvRows = [
      headers.join(','),
      ...data.map(row => headers.map(header => `"${(row as any)[header]}"`).join(','))
    ];
    
    return csvRows.join('\n');
  }

  refreshData(): void {
    this.loadData();
    this.snackBar.open('Données actualisées', 'Fermer', { duration: 2000 });
  }

  clearFilters(): void {
    this.filters = {
      searchTerm: '',
      serviceId: undefined,
      priceRange: { min: 0, max: 1000 },
      durationRange: { min: 0, max: 480 },
      hasMaterials: null,
      hasMultipleRates: null
    };
    this.applyFilters();
  }



  // Événements de filtrage
  onSearchChange(): void {
    this.applyFilters();
  }

  onServiceChange(): void {
    this.applyFilters();
  }

  onPriceRangeChange(): void {
    this.applyFilters();
  }

  onDurationRangeChange(): void {
    this.applyFilters();
  }

  onMaterialsFilterChange(): void {
    this.applyFilters();
  }

  onRatesFilterChange(): void {
    this.applyFilters();
  }

  // Méthodes de pagination personnalisée
  updatePagination(): void {
    this.totalPages = Math.ceil(this.filteredTasks.length / this.pageSize);
    if (this.currentPage > this.totalPages) {
      this.currentPage = 1;
    }
    this.updatePaginatedTasks();
  }

  updatePaginatedTasks(): void {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.paginatedTasks = this.filteredTasks.slice(startIndex, endIndex);
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.updatePaginatedTasks();
    }
  }

  previousPage(): void {
    this.goToPage(this.currentPage - 1);
  }

  nextPage(): void {
    this.goToPage(this.currentPage + 1);
  }

  changePageSize(newSize: number): void {
    this.pageSize = newSize;
    this.currentPage = 1;
    this.updatePagination();
  }

  getPageNumbers(): number[] {
    const pages: number[] = [];
    for (let i = 1; i <= this.totalPages; i++) {
      pages.push(i);
    }
    return pages;
  }
}
