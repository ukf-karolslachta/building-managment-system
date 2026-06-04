import { TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { BuildingService } from '../../services/building.service';
import { InterfaceComponent } from './interface.component';

class ResizeObserverMock {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}

const waitForAsyncValidation = (): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, 350);
  });

describe('InterfaceComponent', () => {
  beforeAll(() => {
    globalThis.ResizeObserver ??= ResizeObserverMock as unknown as typeof ResizeObserver;
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InterfaceComponent],
      providers: [provideNoopAnimations()],
    }).compileComponents();
  });

  it('renders the requested building details', () => {
    const fixture = TestBed.createComponent(InterfaceComponent);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('h1')?.textContent).toContain('30 St Mary Axe');
    expect(compiled.querySelector('address')?.textContent).toContain('30 St Mary Axe, London');
  });

  it('enables save only after async nickname validation passes', async () => {
    const fixture = TestBed.createComponent(InterfaceComponent);
    fixture.detectChanges();

    const saveButton = fixture.nativeElement.querySelector('.save-button') as HTMLButtonElement;

    expect(saveButton.disabled).toBe(true);

    await waitForAsyncValidation();
    fixture.detectChanges();

    expect(fixture.componentInstance.nicknameEditorState().canSave).toBe(true);
    expect(saveButton.disabled).toBe(false);
  });

  it('saves current nickname rows back to the building service signal', () => {
    const fixture = TestBed.createComponent(InterfaceComponent);
    const buildingService = TestBed.inject(BuildingService);
    fixture.detectChanges();

    fixture.componentInstance.onNicknameStateChange({
      canSave: true,
      pending: false,
      nicknames: [
        {
          id: 'nickname-test',
          buildingName: '30 St Mary Axe',
          name: 'anchor',
          info: 'Updated from interface save.',
          createdAt: '2026-06-03T08:00:00.000Z',
          updatedAt: '2026-06-03T08:00:00.000Z',
          targetType: 'building',
        },
      ],
    });

    fixture.componentInstance.saveNicknames();

    expect(buildingService.currentNicknames()).toEqual([
      {
        id: 'nickname-test',
        buildingName: '30 St Mary Axe',
        name: 'anchor',
        info: 'Updated from interface save.',
        createdAt: '2026-06-03T08:00:00.000Z',
        updatedAt: '2026-06-03T08:00:00.000Z',
        targetType: 'building',
      },
    ]);
    expect(buildingService.currentNicknameCount()).toBe(1);
  });

  it('renders current nickname count from the table state through the service', () => {
    const fixture = TestBed.createComponent(InterfaceComponent);
    const buildingService = TestBed.inject(BuildingService);
    fixture.detectChanges();

    fixture.componentInstance.onNicknameStateChange({
      canSave: true,
      pending: false,
      nicknames: [
        {
          id: 'nickname-a',
          buildingName: '30 St Mary Axe',
          name: 'anchor',
          info: 'First row.',
          createdAt: '2026-06-03T08:00:00.000Z',
          updatedAt: '2026-06-03T08:00:00.000Z',
          targetType: 'building',
        },
        {
          id: 'nickname-b',
          buildingName: '30 St Mary Axe',
          name: 'atrium',
          info: 'Second row.',
          createdAt: '2026-06-03T08:00:00.000Z',
          updatedAt: '2026-06-03T08:00:00.000Z',
          targetType: 'building',
        },
        {
          id: 'nickname-c',
          buildingName: '30 St Mary Axe',
          name: 'apex',
          info: 'Third row.',
          createdAt: '2026-06-03T08:00:00.000Z',
          updatedAt: '2026-06-03T08:00:00.000Z',
          targetType: 'building',
        },
      ],
    });
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;

    expect(buildingService.currentNicknameCount()).toBe(3);
    expect(compiled.querySelector('.current-nickname-count')?.textContent?.trim()).toBe('3');
    expect(compiled.querySelector('.current-building-count')?.textContent?.trim()).toBe('1');
  });

  it('creates a nickname through the service using building name as key', () => {
    const fixture = TestBed.createComponent(InterfaceComponent);
    const buildingService = TestBed.inject(BuildingService);
    fixture.detectChanges();

    fixture.componentInstance.createNickname({
      buildingName: 'New Tower',
      name: 'anchor',
      info: 'Created from create dialog.',
    });
    fixture.detectChanges();

    expect(buildingService.currentNicknames().at(-1)).toEqual(
      expect.objectContaining({
        buildingName: 'New Tower',
        name: 'anchor',
        info: 'Created from create dialog.',
      }),
    );
    expect(buildingService.currentBuildingCount()).toBe(2);
    expect(
      (fixture.nativeElement as HTMLElement)
        .querySelector('.current-building-count')
        ?.textContent?.trim(),
    ).toBe('2');
  });
});
