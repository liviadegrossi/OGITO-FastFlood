import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ElevationDialogComponent } from './elevation-dialog.component';

describe('ElevationDialogComponent', () => {
  let component: ElevationDialogComponent;
  let fixture: ComponentFixture<ElevationDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ElevationDialogComponent],
    })
    .compileComponents();

    fixture = TestBed.createComponent(ElevationDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
