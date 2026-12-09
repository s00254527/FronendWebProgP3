import { TestBed } from '@angular/core/testing';

import { AuthCustom } from './auth-custom';

describe('AuthCustom', () => {
  let service: AuthCustom;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AuthCustom);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
