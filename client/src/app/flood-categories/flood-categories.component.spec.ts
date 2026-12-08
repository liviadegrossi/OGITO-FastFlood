import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FloodCategoriesComponent } from './flood-categories.component';

describe('FloodCategoriesComponent', () => {
  let component: FloodCategoriesComponent;
  let fixture: ComponentFixture<FloodCategoriesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FloodCategoriesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FloodCategoriesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
