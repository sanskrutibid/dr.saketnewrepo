import { ComponentFixture, TestBed } from '@angular/core/testing';

import { KneeComponent } from './knee.component';

describe('KneeComponent', () => {
  let component: KneeComponent;
  let fixture: ComponentFixture<KneeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [KneeComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(KneeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
