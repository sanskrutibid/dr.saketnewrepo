import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HeadDetailsComponent } from './head-details.component';

describe('HeadDetailsComponent', () => {
  let component: HeadDetailsComponent;
  let fixture: ComponentFixture<HeadDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HeadDetailsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HeadDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
