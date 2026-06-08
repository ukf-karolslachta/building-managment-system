import { DatePipe } from '@angular/common';
import { Component, DestroyRef, EventEmitter, Input, Output, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ColumnMode, NgxDatatableModule } from '@swimlane/ngx-datatable';
import { forkJoin, map, take } from 'rxjs';
import { NicknameCreateDto, NicknameDto } from '../../dto/nickname.dto';
import { DUPLICATE_NICKNAME_ERROR_MESSAGE } from '../../services/building.service';
import { NicknameValidationService } from '../../services/nickname-validation.service';
import {
  NicknameCreateDialogComponent,
  NicknameCreateDialogResult,
} from './nickname-create-dialog.component';
import { NicknameDeleteDialogComponent } from './nickname-delete-dialog.component';
import {
  NicknameEditDialogComponent,
  NicknameEditDialogResult,
} from './nickname-edit-dialog.component';

export interface NicknameEditorState {
  canSave: boolean;
  nicknames: NicknameDto[];
  pending: boolean;
}

@Component({
  selector: 'app-nickname-editor',
  imports: [DatePipe, MatButtonModule, MatIconModule, MatTooltipModule, NgxDatatableModule],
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
  protected readonly duplicateObjectErrorMessage = DUPLICATE_NICKNAME_ERROR_MESSAGE;

  protected rows: NicknameDto[] = [];
  protected rowValidationPending = false;

  @Output() readonly createNickname = new EventEmitter<NicknameCreateDto>();
  @Output() readonly stateChange = new EventEmitter<NicknameEditorState>();

  @Input()
  set values(values: readonly NicknameDto[] | readonly string[] | null) {
    this.hasInput = true;
    this.rows = (values ?? []).map((nickname) => this.toNicknameDto(nickname));
    this.validateRows();
  }

  get canSave(): boolean {
    return (
      this.hasInput &&
      !this.rowValidationPending &&
      this.invalidNicknameIds.size === 0 &&
      !this.hasDuplicateObjects &&
      this.rows.every((nickname) => nickname.buildingName.trim().length > 0) &&
      this.rows.every((nickname) => nickname.name.trim().length > 0)
    );
  }

  protected get hasDuplicateObjects(): boolean {
    return this.hasDuplicateRows();
  }

  openCreateNicknameDialog(): void {
    this.dialog
      .open<NicknameCreateDialogComponent, void, NicknameCreateDialogResult>(
        NicknameCreateDialogComponent,
        {
          width: 'min(560px, calc(100vw - 32px))',
        },
      )
      .afterClosed()
      .pipe(take(1))
      .subscribe((result) => {
        if (!result) {
          return;
        }

        this.createNickname.emit(result);
      });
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
      buildingName: '30 St Mary Axe',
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

  private hasDuplicateRows(): boolean {
    const nicknameKeys = new Set<string>();

    for (const nickname of this.rows) {
      const buildingName = nickname.buildingName.trim();
      const name = nickname.name.trim();

      if (!buildingName || !name) {
        continue;
      }

      const nicknameKey = [buildingName, name].map((value) => this.keyOf(value)).join('|');

      if (nicknameKeys.has(nicknameKey)) {
        return true;
      }

      nicknameKeys.add(nicknameKey);
    }

    return false;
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

  private keyOf(value: string): string {
    return value.trim().toLowerCase();
  }
}
