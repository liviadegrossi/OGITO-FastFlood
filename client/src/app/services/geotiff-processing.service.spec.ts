import { TestBed } from '@angular/core/testing';

import { GeotiffProcessingService } from './geotiff-processing.service';

describe('GeotiffProcessingService', () => {
  let service: GeotiffProcessingService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(GeotiffProcessingService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
