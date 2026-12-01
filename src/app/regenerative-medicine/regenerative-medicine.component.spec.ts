import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RegenerativeMedicineComponent } from './regenerative-medicine.component';

describe('RegenerativeMedicineComponent', () => {
  let component: RegenerativeMedicineComponent;
  let fixture: ComponentFixture<RegenerativeMedicineComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RegenerativeMedicineComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RegenerativeMedicineComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
