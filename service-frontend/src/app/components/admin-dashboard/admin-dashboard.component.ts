import { Component } from '@angular/core';
import {AdminSidebarComponent} from '../admin-sidebar/admin-sidebar.component';

@Component({
  standalone: true,
  selector: 'app-admin-dashboard',
  imports: [
    AdminSidebarComponent
  ],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.css'
})
export class AdminDashboardComponent {

}
