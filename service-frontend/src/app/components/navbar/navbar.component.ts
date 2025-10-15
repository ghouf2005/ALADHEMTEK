import { Component } from '@angular/core';
import {NavigationEnd, Router, RouterLink, RouterLinkActive} from '@angular/router';
import { filter } from 'rxjs/operators';
import {AuthService} from '../../services/auth.service';
import {CommonModule} from '@angular/common';
import {MatToolbar} from '@angular/material/toolbar';
import {MatAnchor, MatButton} from '@angular/material/button';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [
    RouterLink,
    RouterLinkActive,
    CommonModule,
    MatToolbar,
    MatAnchor,
    MatButton
  ],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css'
})
export class NavbarComponent {
  showLogout = false;

  constructor(private router: Router, private authService: AuthService) {
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        this.showLogout = this.isDashboardRoute(event.urlAfterRedirects);
      });
  }

  isDashboardRoute(url: string): boolean {
    return url.includes('/admin') ||
      url.includes('/client-dashboard') ||
      url.includes('/consultant-dashboard');
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
