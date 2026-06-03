import { Component, inject } from '@angular/core';
import { AsyncValidatorFn, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialogActions,
  MatDialogClose,
  MatDialogContent,
  MatDialogRef,
  MatDialogTitle,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { map, of, take } from 'rxjs';
import { NicknameDto } from '../../dto/nickname.dto';
import { NicknameValidationService } from '../../services/nickname-validation.service';

export interface NicknameEditDialogResult {
  name: string;
  info: string;
}

@Component({
  selector: 'app-nickname-edit-dialog',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatDialogActions,
    MatDialogClose,
    MatDialogContent,
    MatDialogTitle,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './nickname-edit-dialog.component.html',
  styleUrl: './nickname-edit-dialog.component.scss',
})
export class NicknameEditDialogComponent {
  private readonly dialogRef = inject(
    MatDialogRef<NicknameEditDialogComponent, NicknameEditDialogResult>,
  );
  private readonly validationService = inject(NicknameValidationService);
  readonly data = inject<NicknameDto>(MAT_DIALOG_DATA);

  readonly form = new FormGroup({
    name: new FormControl(this.data.name, {
      nonNullable: true,
      asyncValidators: [this.nicknameValidator()],
    }),
    info: new FormControl(this.data.info, {
      nonNullable: true,
    }),
  });

  save(): void {
    if (this.form.invalid || this.form.pending) {
      this.form.markAllAsTouched();
      return;
    }

    this.dialogRef.close({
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
}
