import { TestBed } from '@angular/core/testing';

import { FastfloodService } from './fastflood.service';

describe('FastfloodService', () => {
  let service: FastfloodService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(FastfloodService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
