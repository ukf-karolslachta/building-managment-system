import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialogActions,
  MatDialogClose,
  MatDialogContent,
  MatDialogTitle,
} from '@angular/material/dialog';
import { NicknameDto } from '../../dto/nickname.dto';

@Component({
  selector: 'app-nickname-delete-dialog',
  imports: [MatButtonModule, MatDialogActions, MatDialogClose, MatDialogContent, MatDialogTitle],
  templateUrl: './nickname-delete-dialog.component.html',
  styleUrl: './nickname-delete-dialog.component.scss',
})
export class NicknameDeleteDialogComponent {
  readonly data = inject<NicknameDto>(MAT_DIALOG_DATA);
}
