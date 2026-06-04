import { Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { NicknameCreateDto } from '../../dto/nickname.dto';
import { BuildingService } from '../../services/building.service';
import {
  NicknameEditorComponent,
  NicknameEditorState,
} from '../../shared/nickname-editor/nickname-editor.component';

@Component({
  selector: 'app-interface',
  imports: [NicknameEditorComponent, MatButtonModule, MatDividerModule],
  templateUrl: './interface.component.html',
  styleUrl: './interface.component.scss',
})
export class InterfaceComponent {
  private readonly buildingService = inject(BuildingService);

  readonly building = this.buildingService.currentBuilding;
  readonly nicknames = this.buildingService.currentNicknames;
  readonly currentBuildingCount = this.buildingService.currentBuildingCount;
  readonly currentNicknameCount = this.buildingService.currentNicknameCount;
  readonly nicknameEditorState = signal<NicknameEditorState>({
    canSave: false,
    nicknames: [],
    pending: true,
  });

  onNicknameStateChange(state: NicknameEditorState): void {
    this.nicknameEditorState.set(state);
    this.buildingService.updateCurrentNicknameCount(state.nicknames.length);
  }

  createNickname(command: NicknameCreateDto): void {
    this.buildingService.createNickname(command);
  }

  saveNicknames(): void {
    this.buildingService.updateCurrentNicknames(this.nicknameEditorState().nicknames);

    console.log('Saving nicknames for building', {
      nicknames: this.nicknameEditorState().nicknames,
    });
  }
}
