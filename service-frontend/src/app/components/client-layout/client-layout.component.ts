import { Component } from '@angular/core';
import {AdminSidebarComponent} from "../admin-sidebar/admin-sidebar.component";
import {RouterOutlet} from "@angular/router";
import {ClientSidebarComponent} from '../client-sidebar/client-sidebar.component';

@Component({
  selector: 'app-client-layout',
  imports: [
    RouterOutlet,
    ClientSidebarComponent
  ],
  templateUrl: './client-layout.component.html',
  styleUrl: './client-layout.component.css'
})
export class ClientLayoutComponent {

}
