import { TestBed } from '@angular/core/testing';
import { BuildingService } from './building.service';

describe('BuildingService', () => {
  let service: BuildingService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BuildingService);
  });

  it('exposes current nicknames as a signal and updates them', () => {
    expect(service.currentNicknameCount()).toBe(2);

    service.updateCurrentNicknames([
      {
        id: 'nickname-test',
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

  it('updates the current nickname counter independently from saved rows', () => {
    service.updateCurrentNicknameCount(4);

    expect(service.currentNicknameCount()).toBe(4);
    expect(service.currentNicknames().length).toBe(2);
  });
});
