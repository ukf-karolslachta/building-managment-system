import { computed, Injectable, signal } from '@angular/core';
import { BuildingDto } from '../dto/building.dto';
import { NicknameDto } from '../dto/nickname.dto';

@Injectable({
  providedIn: 'root',
})
export class BuildingService {
  private readonly buildingSignal = signal<BuildingDto>({
    id: '30-st-mary-axe',
    name: '30 St Mary Axe',
    address: '30 St Mary Axe, London',
    description:
      'A distinctive London office tower with a compact footprint, layered workplace areas, and a public identity that makes reliable internal naming important for daily operations.',
    nicknames: [
      {
        id: 'nickname-1',
        name: 'atrium',
        info: 'Primary building nickname used by facilities teams.',
        createdAt: '2026-03-11T09:00:00.000Z',
        updatedAt: '2026-03-11T09:00:00.000Z',
        targetType: 'building',
      },
      {
        id: 'nickname-2',
        name: 'apex',
        info: 'Short internal reference for the top-level office areas.',
        createdAt: '2026-03-12T10:30:00.000Z',
        updatedAt: '2026-03-18T14:15:00.000Z',
        targetType: 'building',
      },
    ],
  });
  private readonly currentNicknameCountSignal = signal(this.buildingSignal().nicknames.length);

  readonly currentBuilding = computed(() => this.cloneBuilding(this.buildingSignal()));
  readonly currentNicknames = computed(() => this.cloneNicknames(this.buildingSignal().nicknames));
  readonly currentNicknameCount = this.currentNicknameCountSignal.asReadonly();

  getBuilding(): BuildingDto {
    return this.currentBuilding();
  }

  updateCurrentNicknames(nicknames: readonly NicknameDto[]): void {
    this.buildingSignal.update((building) => ({
      ...building,
      nicknames: this.cloneNicknames(nicknames),
    }));
    this.updateCurrentNicknameCount(nicknames.length);
  }

  updateCurrentNicknameCount(count: number): void {
    this.currentNicknameCountSignal.set(count);
  }

  private cloneBuilding(building: BuildingDto): BuildingDto {
    return {
      ...building,
      nicknames: this.cloneNicknames(building.nicknames),
    };
  }

  private cloneNicknames(nicknames: readonly NicknameDto[]): NicknameDto[] {
    return nicknames.map((nickname) => ({ ...nickname }));
  }
}
