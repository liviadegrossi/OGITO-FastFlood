import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CalibrateModelComponent } from './calibrate-model.component';

describe('CalibrateModelComponent', () => {
  let component: CalibrateModelComponent;
  let fixture: ComponentFixture<CalibrateModelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CalibrateModelComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CalibrateModelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
