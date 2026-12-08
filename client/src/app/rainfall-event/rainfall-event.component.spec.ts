import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RainfallEventComponent } from './rainfall-event.component';

describe('RainfallEventComponent', () => {
  let component: RainfallEventComponent;
  let fixture: ComponentFixture<RainfallEventComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RainfallEventComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RainfallEventComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
