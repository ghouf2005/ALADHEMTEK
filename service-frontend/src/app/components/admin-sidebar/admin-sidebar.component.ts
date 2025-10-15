import { Component, HostBinding } from '@angular/core';
import {RouterLink, RouterLinkActive} from '@angular/router';

@Component({
  selector: 'app-admin-sidebar',
  imports: [
    RouterLink,
    RouterLinkActive
  ],
  templateUrl: './admin-sidebar.component.html',
  styleUrl: './admin-sidebar.component.css'
})

export class AdminSidebarComponent {
  isClosed = true; // Sidebar starts in closed state

  // Bind .closed class on host element when sidebar is collapsed
  @HostBinding('class.closed') get closed() {
    return this.isClosed;
  }
  openSidebar() {
    this.isClosed = false;
  }

  closeSidebar() {
    this.isClosed = true;
  }
}
