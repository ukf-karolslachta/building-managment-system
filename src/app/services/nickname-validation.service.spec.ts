import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { NicknameValidationService } from './nickname-validation.service';

describe('NicknameValidationService', () => {
  let service: NicknameValidationService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(NicknameValidationService);
  });

  it('returns true when nickname starts with letter a', async () => {
    const result = await firstValueFrom(service.isValidNickname('atrium'));

    expect(result).toBe(true);
  });

  it('returns false when nickname does not start with letter a', async () => {
    const result = await firstValueFrom(service.isValidNickname('london'));

    expect(result).toBe(false);
  });
});
