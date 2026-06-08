import { TestBed } from '@angular/core/testing';
import { MatDialogRef } from '@angular/material/dialog';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { DUPLICATE_NICKNAME_ERROR_MESSAGE } from '../../services/building.service';
import { NicknameCreateDialogComponent } from './nickname-create-dialog.component';

describe('NicknameCreateDialogComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NicknameCreateDialogComponent],
      providers: [
        provideNoopAnimations(),
        {
          provide: MatDialogRef,
          useValue: {
            close: vi.fn(),
          },
        },
      ],
    }).compileComponents();
  });

  it('marks the form as duplicate when building name and nickname already exist', () => {
    const fixture = TestBed.createComponent(NicknameCreateDialogComponent);
    const component = fixture.componentInstance;

    component.form.setValue({
      buildingName: ' 30 st mary axe ',
      name: ' ATRIUM ',
      info: ' Different dialog info. ',
    });
    component.form.markAllAsTouched();
    fixture.detectChanges();

    expect(component.form.hasError('duplicateObject')).toBe(true);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      DUPLICATE_NICKNAME_ERROR_MESSAGE,
    );
  });
});
