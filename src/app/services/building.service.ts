import { computed, Injectable, signal } from '@angular/core';
import { BuildingDto } from '../dto/building.dto';
import { NicknameCreateDto, NicknameDto } from '../dto/nickname.dto';

export const DUPLICATE_NICKNAME_ERROR_MESSAGE = 'This object already exists.';

@Injectable({
  providedIn: 'root',
})
export class BuildingService {
  private readonly buildingsSignal = signal<BuildingDto[]>([
    {
      name: '30 St Mary Axe',
      address: '30 St Mary Axe, London',
      description:
        'A distinctive London office tower with a compact footprint, layered workplace areas, and a public identity that makes reliable internal naming important for daily operations.',
      nicknames: [
        {
          id: 'nickname-1',
          buildingName: '30 St Mary Axe',
          name: 'atrium',
          info: 'Primary building nickname used by facilities teams.',
          createdAt: '2026-03-11T09:00:00.000Z',
          updatedAt: '2026-03-11T09:00:00.000Z',
          targetType: 'building',
        },
        {
          id: 'nickname-2',
          buildingName: '30 St Mary Axe',
          name: 'apex',
          info: 'Short internal reference for the top-level office areas.',
          createdAt: '2026-03-12T10:30:00.000Z',
          updatedAt: '2026-03-18T14:15:00.000Z',
          targetType: 'building',
        },
      ],
    },
  ]);
  private readonly currentNicknameCountSignal = signal(
    this.flattenNicknames(this.buildingsSignal()).length,
  );

  readonly currentBuildings = computed(() => this.cloneBuildings(this.buildingsSignal()));
  readonly currentBuildingCount = computed(() => this.buildingsSignal().length);
  readonly currentBuildingNames = computed(() =>
    this.buildingsSignal().map((building) => building.name),
  );
  readonly currentBuilding = computed(() =>
    this.cloneBuilding(this.buildingsSignal()[0] ?? this.createBuilding('30 St Mary Axe')),
  );
  readonly currentNicknames = computed(() => this.flattenNicknames(this.buildingsSignal()));
  readonly currentNicknameCount = this.currentNicknameCountSignal.asReadonly();

  getBuilding(): BuildingDto {
    return this.currentBuilding();
  }

  createNickname(command: NicknameCreateDto): void {
    const buildingName = command.buildingName.trim();
    const nicknameName = command.name.trim();
    const info = command.info.trim();

    if (!buildingName || !nicknameName || !info) {
      return;
    }

    if (this.hasDuplicateNickname({ buildingName, name: nicknameName, info })) {
      throw new Error(DUPLICATE_NICKNAME_ERROR_MESSAGE);
    }

    const now = new Date().toISOString();

    this.buildingsSignal.update((buildings) => {
      const existingBuildingIndex = buildings.findIndex(
        (building) => this.keyOf(building.name) === this.keyOf(buildingName),
      );

      if (existingBuildingIndex >= 0) {
        return buildings.map((building, index) => {
          if (index !== existingBuildingIndex) {
            return this.cloneBuilding(building);
          }

          return {
            ...building,
            nicknames: [
              ...this.cloneNicknames(building.nicknames, building.name),
              this.createNicknameRow({
                buildingName: building.name,
                name: nicknameName,
                info,
                now,
              }),
            ],
          };
        });
      }

      return [
        ...this.cloneBuildings(buildings),
        {
          name: buildingName,
          address: 'Address not specified',
          description: 'Building was created from the nickname editor.',
          nicknames: [
            this.createNicknameRow({
              buildingName,
              name: nicknameName,
              info,
              now,
            }),
          ],
        },
      ];
    });

    this.updateCurrentNicknameCount(this.currentNicknames().length);
  }

  hasDuplicateNickname(command: NicknameCreateDto): boolean {
    const buildingName = command.buildingName.trim();
    const nicknameName = command.name.trim();

    if (!buildingName || !nicknameName) {
      return false;
    }

    const duplicateKey = this.nicknameKey({ buildingName, name: nicknameName });

    return this.currentNicknames().some(
      (nickname) =>
        this.nicknameKey({
          buildingName: nickname.buildingName,
          name: nickname.name,
        }) === duplicateKey,
    );
  }

  hasDuplicateNicknameRows(nicknames: readonly NicknameCreateDto[]): boolean {
    const nicknameKeys = new Set<string>();

    for (const nickname of nicknames) {
      const buildingName = nickname.buildingName.trim();
      const nicknameName = nickname.name.trim();

      if (!buildingName || !nicknameName) {
        continue;
      }

      const nicknameKey = this.nicknameKey({ buildingName, name: nicknameName });

      if (nicknameKeys.has(nicknameKey)) {
        return true;
      }

      nicknameKeys.add(nicknameKey);
    }

    return false;
  }

  updateCurrentNicknames(nicknames: readonly NicknameDto[]): void {
    if (this.hasDuplicateNicknameRows(nicknames)) {
      throw new Error(DUPLICATE_NICKNAME_ERROR_MESSAGE);
    }

    this.buildingsSignal.set(this.buildBuildingsFromNicknames(nicknames));
    this.updateCurrentNicknameCount(nicknames.length);
  }

  updateCurrentNicknameCount(count: number): void {
    this.currentNicknameCountSignal.set(count);
  }

  private buildBuildingsFromNicknames(nicknames: readonly NicknameDto[]): BuildingDto[] {
    const existingBuildings = this.buildingsSignal();
    const buildingsByKey = new Map<string, BuildingDto>();

    if (nicknames.length === 0) {
      return [
        this.cloneBuilding(existingBuildings[0] ?? this.createBuilding('30 St Mary Axe')),
      ].map((building) => ({
        ...building,
        nicknames: [],
      }));
    }

    nicknames.forEach((nickname) => {
      const buildingName = nickname.buildingName.trim();
      const key = this.keyOf(buildingName);
      const existingBuilding = buildingsByKey.get(key);
      const baseBuilding =
        existingBuilding ??
        this.withoutNicknames(
          existingBuildings.find((building) => this.keyOf(building.name) === key) ??
            this.createBuilding(buildingName),
        );

      buildingsByKey.set(key, {
        ...baseBuilding,
        name: baseBuilding.name || buildingName,
        nicknames: [
          ...baseBuilding.nicknames,
          {
            ...nickname,
            buildingName: baseBuilding.name || buildingName,
          },
        ],
      });
    });

    return [...buildingsByKey.values()].map((building) => this.cloneBuilding(building));
  }

  private createBuilding(name: string): BuildingDto {
    return {
      name,
      address: 'Address not specified',
      description: 'Building was created from the nickname editor.',
      nicknames: [],
    };
  }

  private createNicknameRow(input: {
    buildingName: string;
    name: string;
    info: string;
    now: string;
  }): NicknameDto {
    return {
      id: crypto.randomUUID(),
      buildingName: input.buildingName,
      name: input.name,
      info: input.info,
      createdAt: input.now,
      updatedAt: input.now,
      targetType: 'building',
    };
  }

  private cloneBuilding(building: BuildingDto): BuildingDto {
    return {
      ...building,
      nicknames: this.cloneNicknames(building.nicknames, building.name),
    };
  }

  private cloneBuildings(buildings: readonly BuildingDto[]): BuildingDto[] {
    return buildings.map((building) => this.cloneBuilding(building));
  }

  private withoutNicknames(building: BuildingDto): BuildingDto {
    return {
      ...building,
      nicknames: [],
    };
  }

  private cloneNicknames(nicknames: readonly NicknameDto[], buildingName: string): NicknameDto[] {
    return nicknames.map((nickname) => ({
      ...nickname,
      buildingName: nickname.buildingName || buildingName,
    }));
  }

  private flattenNicknames(buildings: readonly BuildingDto[]): NicknameDto[] {
    return buildings.flatMap((building) => this.cloneNicknames(building.nicknames, building.name));
  }

  private nicknameKey(command: Pick<NicknameCreateDto, 'buildingName' | 'name'>): string {
    return [command.buildingName, command.name].map((value) => this.keyOf(value)).join('|');
  }

  private keyOf(value: string): string {
    return value.trim().toLowerCase();
  }
}
