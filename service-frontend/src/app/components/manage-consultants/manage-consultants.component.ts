import { Component, OnInit, inject } from '@angular/core';
import { ConsultantService } from '../../services/consultant.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { SalarieInterface } from '../../models/salarie-interface';
import {MatIcon} from '@angular/material/icon';
import {MatTooltip} from '@angular/material/tooltip';
import {ResumeService} from '../../services/resume.service';
@Component({
  selector: 'app-manage-consultants',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatButtonModule,
    MatIcon,
    MatTooltip
  ],
  templateUrl: './manage-consultants.component.html',
  styleUrls: ['./manage-consultants.component.css']
})
export class ManageConsultantsComponent implements OnInit {
  salarieService = inject(ConsultantService);
  snackBar = inject(MatSnackBar);
  resumeService = inject(ResumeService);
  salaries: SalarieInterface[] = [];
  displayedColumns = ['id', 'name', 'email', 'status', 'actions'];
  loading = false;
  ngOnInit(): void {
    this.fetchAll();
  }

  fetchAll() {
    this.salarieService.getAll().subscribe({
      next: (data) => (this.salaries = data),
      error: () => this.snackBar.open('Failed to load salaries', 'Close', { duration: 3000 }),
    });
  }

  approve(salarie: SalarieInterface) {
    this.loading = true;
    this.salarieService.approve(salarie.id!).subscribe({
      next: () => {
        this.snackBar.open('Salarie approved', 'Close', { duration: 2000 });
        this.fetchAll();
      },
      complete: () => this.loading = false
    });
  }


  reject(id: number) {
    this.salarieService.reject(id).subscribe(() => {
      this.snackBar.open('Salarie rejected', 'Close', { duration: 2000 });
      this.fetchAll();
    });
  }

  delete(id: number) {
    this.salarieService.delete(id).subscribe(() => {
      this.snackBar.open('Salarie deleted', 'Close', { duration: 2000 });
      this.fetchAll();
    });
  }

  viewResume(resumePath: string) {
    const url = this.resumeService.getResumeUrl(resumePath);
    const extension = resumePath.split('.').pop()?.toLowerCase();

    // For PDF and TXT open in new tab
    if (extension === 'pdf' || extension === 'txt') {
      window.open(url, '_blank');
    } else {
      // For DOC, DOCX, or other unsupported preview formats:
      // force file download

      const link = document.createElement('a');
      link.href = url;
      link.download = resumePath; // triggers download instead of navigation
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }

  downloadResume(resumePath: string) {
    const url = this.resumeService.getResumeUrl(resumePath);

    const link = document.createElement('a');
    link.href = url;
    link.download = resumePath;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }


}
