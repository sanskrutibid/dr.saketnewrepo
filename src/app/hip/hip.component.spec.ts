import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HipComponent } from './hip.component';

describe('HipComponent', () => {
  let component: HipComponent;
  let fixture: ComponentFixture<HipComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HipComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HipComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
