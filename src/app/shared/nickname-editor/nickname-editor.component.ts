import { DatePipe } from '@angular/common';
import { Component, DestroyRef, EventEmitter, Input, Output, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AsyncValidatorFn, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ColumnMode, NgxDatatableModule } from '@swimlane/ngx-datatable';
import { forkJoin, map, merge, of, take, tap } from 'rxjs';
import { NicknameDto } from '../../dto/nickname.dto';
import { NicknameValidationService } from '../../services/nickname-validation.service';
import {
  NicknameEditDialogComponent,
  NicknameEditDialogResult,
} from './nickname-edit-dialog.component';
import { NicknameDeleteDialogComponent } from './nickname-delete-dialog.component';

export interface NicknameEditorState {
  canSave: boolean;
  nicknames: NicknameDto[];
  pending: boolean;
}

@Component({
  selector: 'app-nickname-editor',
  imports: [
    DatePipe,
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
    NgxDatatableModule,
  ],
  templateUrl: './nickname-editor.component.html',
  styleUrl: './nickname-editor.component.scss',
})
export class NicknameEditorComponent {
  private readonly validationService = inject(NicknameValidationService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly dialog = inject(MatDialog);

  private hasInput = false;
  private stateEmitScheduled = false;
  private validationRunId = 0;
  private readonly invalidNicknameIds = new Set<string>();

  protected readonly ColumnMode = ColumnMode;
  protected readonly tableMessages = {
    emptyMessage: 'No nicknames yet.',
    totalMessage: 'total',
    selectedMessage: 'selected',
  };

  protected rows: NicknameDto[] = [];
  protected rowValidationPending = false;

  readonly addForm = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      asyncValidators: [this.nicknameValidator()],
    }),
    info: new FormControl('', {
      nonNullable: true,
    }),
  });

  @Output() readonly stateChange = new EventEmitter<NicknameEditorState>();

  constructor() {
    merge(this.addForm.statusChanges, this.addForm.valueChanges)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.scheduleStateEmit());
  }

  @Input()
  set values(values: readonly NicknameDto[] | readonly string[] | null) {
    this.hasInput = true;
    this.rows = (values ?? []).map((nickname) => this.toNicknameDto(nickname));
    this.validateRows();
  }

  get canAdd(): boolean {
    return (
      this.addForm.valid &&
      !this.addForm.pending &&
      this.addForm.controls.name.value.trim().length > 0 &&
      this.addForm.controls.info.value.trim().length > 0
    );
  }

  get canSave(): boolean {
    return (
      this.hasInput &&
      !this.rowValidationPending &&
      this.invalidNicknameIds.size === 0 &&
      this.rows.every((nickname) => nickname.name.trim().length > 0)
    );
  }

  addNickname(): void {
    if (!this.canAdd) {
      this.addForm.markAllAsTouched();
      return;
    }

    const now = new Date().toISOString();
    const name = this.addForm.controls.name.value.trim();
    const info = this.addForm.controls.info.value.trim();

    this.rows = [
      ...this.rows,
      {
        id: crypto.randomUUID(),
        name,
        info,
        createdAt: now,
        updatedAt: now,
        targetType: 'building',
      },
    ];

    this.addForm.reset({ name: '', info: '' });
    this.validateRows();
  }

  editNickname(row: NicknameDto): void {
    this.dialog
      .open<NicknameEditDialogComponent, NicknameDto, NicknameEditDialogResult>(
        NicknameEditDialogComponent,
        {
          width: 'min(560px, calc(100vw - 32px))',
          data: row,
        },
      )
      .afterClosed()
      .pipe(take(1))
      .subscribe((result) => {
        if (!result) {
          return;
        }

        this.rows = this.rows.map((nickname) =>
          nickname.id === row.id
            ? {
                ...nickname,
                name: result.name,
                info: result.info,
                updatedAt: new Date().toISOString(),
              }
            : nickname,
        );
        this.validateRows();
      });
  }

  deleteNickname(row: NicknameDto): void {
    this.dialog
      .open<NicknameDeleteDialogComponent, NicknameDto, boolean>(NicknameDeleteDialogComponent, {
        width: 'min(440px, calc(100vw - 32px))',
        data: row,
      })
      .afterClosed()
      .pipe(take(1))
      .subscribe((confirmed) => {
        if (!confirmed) {
          return;
        }

        this.rows = this.rows.filter((nickname) => nickname.id !== row.id);
        this.validateRows();
      });
  }

  getNicknames(): NicknameDto[] {
    return this.rows.map((nickname) => ({ ...nickname }));
  }

  private toNicknameDto(nickname: NicknameDto | string): NicknameDto {
    if (typeof nickname !== 'string') {
      return { ...nickname };
    }

    const now = new Date().toISOString();

    return {
      id: crypto.randomUUID(),
      name: nickname,
      info: 'Imported nickname.',
      createdAt: now,
      updatedAt: now,
      targetType: 'building',
    };
  }

  private validateRows(): void {
    const runId = ++this.validationRunId;
    this.invalidNicknameIds.clear();

    if (this.rows.length === 0) {
      this.rowValidationPending = false;
      this.scheduleStateEmit();
      return;
    }

    this.rowValidationPending = true;
    this.scheduleStateEmit();

    forkJoin(
      this.rows.map((nickname) =>
        this.validationService.isValidNickname(nickname.name).pipe(
          map((isValid) => ({
            id: nickname.id,
            isValid,
          })),
          take(1),
        ),
      ),
    )
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((results) => {
        if (runId !== this.validationRunId) {
          return;
        }

        results.forEach((result) => {
          if (!result.isValid) {
            this.invalidNicknameIds.add(result.id);
          }
        });
        this.rowValidationPending = false;
        this.scheduleStateEmit();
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
        tap(() => this.scheduleStateEmit()),
        take(1),
      );
    };
  }

  private scheduleStateEmit(): void {
    if (this.stateEmitScheduled) {
      return;
    }

    this.stateEmitScheduled = true;

    queueMicrotask(() => {
      this.stateEmitScheduled = false;
      this.stateChange.emit({
        canSave: this.canSave,
        nicknames: this.getNicknames(),
        pending: this.rowValidationPending,
      });
    });
  }
}
