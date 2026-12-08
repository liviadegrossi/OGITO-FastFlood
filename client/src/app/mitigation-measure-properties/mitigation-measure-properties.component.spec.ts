import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MitigationMeasurePropertiesComponent } from './mitigation-measure-properties.component';

describe('MitigationMeasureDialogComponent', () => {
  let component: MitigationMeasurePropertiesComponent;
  let fixture: ComponentFixture<MitigationMeasurePropertiesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MitigationMeasurePropertiesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MitigationMeasurePropertiesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
