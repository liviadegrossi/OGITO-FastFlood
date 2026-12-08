import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SimulateFloodComponent } from './simulate-flood.component';

describe('SimulateFloodComponent', () => {
  let component: SimulateFloodComponent;
  let fixture: ComponentFixture<SimulateFloodComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SimulateFloodComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SimulateFloodComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
