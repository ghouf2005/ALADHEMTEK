import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalarieSidebarComponent } from './salarie-sidebar.component';

describe('SalarieSidebarComponent', () => {
  let component: SalarieSidebarComponent;
  let fixture: ComponentFixture<SalarieSidebarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SalarieSidebarComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SalarieSidebarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
