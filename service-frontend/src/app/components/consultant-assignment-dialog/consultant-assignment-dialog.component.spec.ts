import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConsultantAssignmentDialogComponent } from './consultant-assignment-dialog.component';

describe('ConsultantAssignmentDialogComponent', () => {
  let component: ConsultantAssignmentDialogComponent;
  let fixture: ComponentFixture<ConsultantAssignmentDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConsultantAssignmentDialogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ConsultantAssignmentDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
