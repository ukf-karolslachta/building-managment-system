import { TestBed } from '@angular/core/testing';
import { BuildingService, DUPLICATE_NICKNAME_ERROR_MESSAGE } from './building.service';

describe('BuildingService', () => {
  let service: BuildingService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BuildingService);
  });

  it('exposes current nicknames as a signal and updates them', () => {
    expect(service.currentBuildingCount()).toBe(1);
    expect(service.currentNicknameCount()).toBe(2);

    service.updateCurrentNicknames([
      {
        id: 'nickname-test',
        buildingName: '30 St Mary Axe',
        name: 'anchor',
        info: 'Signal backed nickname.',
        createdAt: '2026-06-03T08:00:00.000Z',
        updatedAt: '2026-06-03T08:00:00.000Z',
        targetType: 'building',
      },
    ]);

    expect(service.currentNicknames()).toEqual([
      {
        id: 'nickname-test',
        buildingName: '30 St Mary Axe',
        name: 'anchor',
        info: 'Signal backed nickname.',
        createdAt: '2026-06-03T08:00:00.000Z',
        updatedAt: '2026-06-03T08:00:00.000Z',
        targetType: 'building',
      },
    ]);

    expect(service.currentNicknameCount()).toBe(1);
    expect(service.currentBuilding().nicknames).toEqual(service.currentNicknames());
  });

  it('adds a nickname to an existing building when the building name already exists', () => {
    expect(service.currentBuildingCount()).toBe(1);
    expect(service.currentBuildingNames()).toEqual(['30 St Mary Axe']);

    service.createNickname({
      buildingName: '30 st mary axe',
      name: 'anchor',
      info: 'Added to the existing building.',
    });

    expect(service.currentBuildings().length).toBe(1);
    expect(service.currentBuildingCount()).toBe(1);
    expect(service.currentBuildingNames()).toEqual(['30 St Mary Axe']);
    expect(service.currentNicknames().at(-1)).toEqual(
      expect.objectContaining({
        buildingName: '30 St Mary Axe',
        name: 'anchor',
        info: 'Added to the existing building.',
      }),
    );
  });

  it('creates a new building when the building name does not exist yet', () => {
    service.createNickname({
      buildingName: 'New Tower',
      name: 'anchor',
      info: 'First nickname for a new building.',
    });

    expect(service.currentBuildings().map((building) => building.name)).toContain('New Tower');
    expect(service.currentBuildingCount()).toBe(2);
    expect(service.currentBuildingNames()).toContain('New Tower');
    expect(service.currentNicknames().at(-1)).toEqual(
      expect.objectContaining({
        buildingName: 'New Tower',
        name: 'anchor',
        info: 'First nickname for a new building.',
      }),
    );
  });

  it('throws when the building name and nickname already exist', () => {
    expect(() =>
      service.createNickname({
        buildingName: ' 30 st mary axe ',
        name: ' ATRIUM ',
        info: ' Primary building nickname used by facilities teams. ',
      }),
    ).toThrow(DUPLICATE_NICKNAME_ERROR_MESSAGE);

    expect(service.currentBuildingCount()).toBe(1);
    expect(service.currentNicknameCount()).toBe(2);
  });

  it('throws when the same building nickname has different info', () => {
    expect(() =>
      service.createNickname({
        buildingName: '30 St Mary Axe',
        name: 'atrium',
        info: 'Different info does not make the nickname unique.',
      }),
    ).toThrow(DUPLICATE_NICKNAME_ERROR_MESSAGE);

    expect(service.currentNicknameCount()).toBe(2);
  });

  it('throws when saved nickname rows contain duplicate building nicknames', () => {
    expect(() =>
      service.updateCurrentNicknames([
        {
          id: 'nickname-a',
          buildingName: '30 St Mary Axe',
          name: 'atrium',
          info: 'Same object.',
          createdAt: '2026-06-03T08:00:00.000Z',
          updatedAt: '2026-06-03T08:00:00.000Z',
          targetType: 'building',
        },
        {
          id: 'nickname-b',
          buildingName: ' 30 st mary axe ',
          name: ' ATRIUM ',
          info: ' Different row info. ',
          createdAt: '2026-06-03T08:00:00.000Z',
          updatedAt: '2026-06-03T08:00:00.000Z',
          targetType: 'building',
        },
      ]),
    ).toThrow(DUPLICATE_NICKNAME_ERROR_MESSAGE);

    expect(service.currentNicknameCount()).toBe(2);
  });

  it('updates the current nickname counter independently from saved rows', () => {
    service.updateCurrentNicknameCount(4);

    expect(service.currentNicknameCount()).toBe(4);
    expect(service.currentNicknames().length).toBe(2);
  });
});
