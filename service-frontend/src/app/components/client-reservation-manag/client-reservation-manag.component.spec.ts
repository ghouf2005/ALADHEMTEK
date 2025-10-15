import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClientReservationManagComponent } from './client-reservation-manag.component';

describe('ClientReservationManagComponent', () => {
  let component: ClientReservationManagComponent;
  let fixture: ComponentFixture<ClientReservationManagComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ClientReservationManagComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ClientReservationManagComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
