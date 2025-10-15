import { Routes } from '@angular/router';
import {LoginComponent} from './components/login/login.component';
import {RegisterComponent} from './components/register/register.component';
import {AdminDashboardComponent} from './components/admin-dashboard/admin-dashboard.component';
import {Home} from './components/home/home.component';
import {ClientDashboardComponent} from './components/client-dashboard/client-dashboard.component';
import {SalarieDashboardComponent} from './components/salarie-dashboard/salarie-dashboard.component';
import {ManageConsultantsComponent} from './components/manage-consultants/manage-consultants.component';

import { TaskFormComponent } from './components/admin/task/task-form.component';
import { AdminLayoutComponent } from './components/admin-layout/admin-layout.component';
import { ProfileClientComponent } from './components/profile-client/profile-client.component';
import { ListServicesTasksComponent } from './components/admin/list-services-tasks/list-services-tasks.component';
import { ListTasksComponent } from './components/admin/list-tasks/list-tasks.component';
import { TaskManagementComponent } from './components/admin/task-management/task-management.component';
import { ServiceComponent } from './components/admin/service/service.component';
import {ClientLayoutComponent} from './components/client-layout/client-layout.component';
import {ClientReservationComponent} from './components/client-reservation/client-reservation.component';
import {
  ClientReservationsManagComponent
} from './components/client-reservation-manag/client-reservation-manag.component';
import {AdminReservationComponent} from './components/admin-reservation/admin-reservation.component';



export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'home', component: Home},
  { path: 'client-dashboard', component: ClientDashboardComponent },
  { path: 'client-profile', component: ProfileClientComponent },
  { path: 'salarie-dashboard', component: SalarieDashboardComponent },

  // Admin Routes with Layout
  {
    path: 'admin',
    component: AdminLayoutComponent,
    children: [
      { path: 'dashboard', component: AdminDashboardComponent },
      { path: 'employees', component: ManageConsultantsComponent },
      { path: 'tasks', component: ListTasksComponent }, // Old tasks list
      { path: 'task-management', component: TaskManagementComponent }, // Enhanced task management
      { path: 'tasks/new', component: TaskFormComponent },
      { path: 'tasks/new/:serviceId', component: TaskFormComponent },
      { path: 'services-tasks', component: ListServicesTasksComponent },
      { path: 'assign-service', component: AdminReservationComponent },

      // Redirect /admin to /admin/dashboard
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },
  //Client Routes with Layout
  {
    path: 'client',
    component: ClientLayoutComponent,
    children: [
      { path: 'client-dashboard', component: ClientDashboardComponent },
      { path: 'apply-for-service', component: ClientReservationComponent },
      { path: 'services', component: ServiceComponent },
      { path: 'my-reservations', component: ClientReservationsManagComponent },
      // Redirect /admin to /admin/dashboard
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },
];
