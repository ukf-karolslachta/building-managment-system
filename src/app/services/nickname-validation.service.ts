import { Injectable } from '@angular/core';
import { delay, Observable, of } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class NicknameValidationService {
  isValidNickname(nickname: string): Observable<boolean> {
    return of(nickname.trim().toLowerCase().startsWith('a')).pipe(delay(250));
  }
}
