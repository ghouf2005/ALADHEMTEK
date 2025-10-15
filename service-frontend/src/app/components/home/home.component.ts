import { Component, OnInit, CUSTOM_ELEMENTS_SCHEMA, AfterViewInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';
import { ReservationDialogComponent } from '../reservation-dialog/reservation-dialog.component';
import { ServiceService } from '../../services/service.service';
import { MatListModule } from '@angular/material/list';
import { register } from 'swiper/element/bundle';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

// Register Swiper custom elements
register();

export interface TaskDto {
  id: number;
  name: string;
  duration: number;
  description: string;
  serviceId: number;
  imageName?: string;
  rates?: any[];
  materials?: any[];
  price?: number; // Current price set by backend
}

export interface ServiceDto {
  id: number;
  name: string;
  description: string;
  img: string;
  categoryId: number;
  categoryName: string;
  tasks: TaskDto[];
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatGridListModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatExpansionModule,
    MatDividerModule,
    MatListModule
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css', './home-modern.css']
})
export class Home implements OnInit, AfterViewInit {
  showScrollTopBtn = false;
  services: ServiceDto[] = [];

  constructor(private dialog: MatDialog, private serviceService: ServiceService) {}

  ngOnInit() {
    this.animateSections();
    window.addEventListener('scroll', this.onScroll, true);
    setTimeout(() => this.animateSections(), 100); // Pour l'affichage initial
    this.fetchServices();
  }

  ngAfterViewInit() {
    this.initializeSwiper();
  }

  ngOnDestroy() {
    window.removeEventListener('scroll', this.onScroll, true);
  }

  onScroll = () => {
    this.showScrollTopBtn = window.scrollY > 300;
    this.animateSections();
  };

  scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  openReservationDialog(service: any) {
    this.dialog.open(ReservationDialogComponent, {
      width: '600px',
      data: { service }
    }).afterClosed().subscribe(result => {
      if (result) {
        // maybe show success toast
      }
    });
  }

  animateSections() {
    const sections = document.querySelectorAll('.section-animate');
    sections.forEach((section: any) => {
      const rect = section.getBoundingClientRect();
      if (rect.top < window.innerHeight - 80) {
        section.classList.add('visible');
      }
    });
  }

  initializeSwiper() {
    // Wait for services to be loaded
    setTimeout(() => {
      const swiperEl = document.querySelector('swiper-container');
      if (swiperEl) {
        const swiperParams = {
          slidesPerView: 3,
          spaceBetween: 20,
          navigation: true,
          pagination: {
            clickable: true,
          },
          breakpoints: {
            320: {
              slidesPerView: 1,
              spaceBetween: 10,
            },
            640: {
              slidesPerView: 2,
              spaceBetween: 15,
            },
            768: {
              slidesPerView: 2,
              spaceBetween: 20,
            },
            1024: {
              slidesPerView: 3,
              spaceBetween: 20,
            },
            1200: {
              slidesPerView: 3,
              spaceBetween: 25,
            },
          },
          autoplay: {
            delay: 3000,
            disableOnInteraction: false,
          },
        };

        Object.assign(swiperEl, swiperParams);
        swiperEl.initialize();
      }
    }, 500);
  }

  fetchServices() {
    this.serviceService.getAllServicesWithTasks().subscribe((data: any[]) => {
      this.services = data;
      // Reinitialize Swiper after services are loaded
      setTimeout(() => {
        this.initializeSwiper();
      }, 100);
    });
  }

  getBadgeClass(service: ServiceDto): string {
    switch ((service.categoryName || '').toLowerCase()) {
      case 'plomberie': return 'service-badge-popular';
      case 'électricité': return 'service-badge-economy';
      case 'nettoyage': return 'service-badge-recommended';
      default: return 'service-badge-popular';
    }
  }

  getServiceIcon(service: ServiceDto): string {
    switch ((service.categoryName || '').toLowerCase()) {
      case 'plomberie': return 'plumbing';
      case 'électricité': return 'electrical_services';
      case 'nettoyage': return 'cleaning_services';
      default: return 'build';
    }
  }

  getMinimumPrice(service: ServiceDto): number {
    if (!service.tasks || service.tasks.length === 0) {
      return 0;
    }
    
    const prices = service.tasks
      .map(task => task.price || 0)
      .filter(price => price > 0);
    
    return prices.length > 0 ? Math.min(...prices) : 0;
  }
}
