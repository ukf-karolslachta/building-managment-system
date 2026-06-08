import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  AsyncValidatorFn,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatOptionModule } from '@angular/material/core';
import {
  MatDialogActions,
  MatDialogClose,
  MatDialogContent,
  MatDialogRef,
  MatDialogTitle,
} from '@angular/material/dialog';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { map, of, take } from 'rxjs';
import { NicknameCreateDto } from '../../dto/nickname.dto';
import { BuildingService, DUPLICATE_NICKNAME_ERROR_MESSAGE } from '../../services/building.service';
import { NicknameValidationService } from '../../services/nickname-validation.service';

export type NicknameCreateDialogResult = NicknameCreateDto;

@Component({
  selector: 'app-nickname-create-dialog',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatAutocompleteModule,
    MatDialogActions,
    MatDialogClose,
    MatDialogContent,
    MatDialogTitle,
    MatFormFieldModule,
    MatInputModule,
    MatOptionModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './nickname-create-dialog.component.html',
  styleUrl: './nickname-create-dialog.component.scss',
})
export class NicknameCreateDialogComponent {
  private readonly dialogRef = inject(
    MatDialogRef<NicknameCreateDialogComponent, NicknameCreateDialogResult>,
  );
  private readonly buildingService = inject(BuildingService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly validationService = inject(NicknameValidationService);
  private readonly buildingNameQuery = signal('');

  readonly duplicateObjectErrorMessage = DUPLICATE_NICKNAME_ERROR_MESSAGE;
  readonly filteredBuildingNames = computed(() => {
    const query = this.buildingNameQuery().trim().toLowerCase();
    const buildingNames = this.buildingService.currentBuildingNames();

    if (!query) {
      return buildingNames;
    }

    return buildingNames.filter((buildingName) => buildingName.toLowerCase().includes(query));
  });

  readonly form = new FormGroup(
    {
      buildingName: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required],
      }),
      name: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required],
        asyncValidators: [this.nicknameValidator()],
      }),
      info: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required],
      }),
    },
    { validators: [this.duplicateNicknameValidator()] },
  );

  constructor() {
    this.form.controls.buildingName.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => this.buildingNameQuery.set(value));
  }

  save(): void {
    if (this.form.invalid || this.form.pending) {
      this.form.markAllAsTouched();
      return;
    }

    this.dialogRef.close({
      buildingName: this.form.controls.buildingName.value.trim(),
      name: this.form.controls.name.value.trim(),
      info: this.form.controls.info.value.trim(),
    });
  }

  private nicknameValidator(): AsyncValidatorFn {
    return (control) => {
      const value = String(control.value ?? '').trim();

      if (!value) {
        return of({ invalidNickname: true });
      }

      return this.validationService.isValidNickname(value).pipe(
        map((isValid) => (isValid ? null : { invalidNickname: true })),
        take(1),
      );
    };
  }

  private duplicateNicknameValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const buildingName = String(control.get('buildingName')?.value ?? '').trim();
      const name = String(control.get('name')?.value ?? '').trim();
      const info = String(control.get('info')?.value ?? '').trim();

      if (!buildingName || !name || !info) {
        return null;
      }

      return this.buildingService.hasDuplicateNickname({ buildingName, name, info })
        ? { duplicateObject: true }
        : null;
    };
  }
}
