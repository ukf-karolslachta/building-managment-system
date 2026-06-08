import { TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { of } from 'rxjs';
import { NicknameCreateDto } from '../../dto/nickname.dto';
import { DUPLICATE_NICKNAME_ERROR_MESSAGE } from '../../services/building.service';
import { NicknameEditorComponent } from './nickname-editor.component';

class ResizeObserverMock {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}

const waitForAsyncValidation = (): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, 350);
  });

describe('NicknameEditorComponent', () => {
  beforeAll(() => {
    globalThis.ResizeObserver ??= ResizeObserverMock as unknown as typeof ResizeObserver;
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NicknameEditorComponent],
      providers: [provideNoopAnimations()],
    }).compileComponents();
  });

  it('allows saving when all nicknames pass async validation', async () => {
    const fixture = TestBed.createComponent(NicknameEditorComponent);
    fixture.componentRef.setInput('values', ['atrium', 'apex']);
    fixture.detectChanges();

    await waitForAsyncValidation();
    fixture.detectChanges();

    expect(fixture.componentInstance.canSave).toBe(true);
    expect(fixture.componentInstance.getNicknames().map((nickname) => nickname.name)).toEqual([
      'atrium',
      'apex',
    ]);
  });

  it('blocks saving when a table row fails async validation', async () => {
    const fixture = TestBed.createComponent(NicknameEditorComponent);
    fixture.componentRef.setInput('values', ['london']);
    fixture.detectChanges();
    await waitForAsyncValidation();
    fixture.detectChanges();

    expect(fixture.componentInstance.canSave).toBe(false);
  });

  it('blocks saving when table rows contain duplicate building nicknames', async () => {
    const fixture = TestBed.createComponent(NicknameEditorComponent);
    fixture.componentRef.setInput('values', [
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
    ]);
    fixture.detectChanges();

    await waitForAsyncValidation();
    fixture.detectChanges();

    expect(fixture.componentInstance.canSave).toBe(false);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      DUPLICATE_NICKNAME_ERROR_MESSAGE,
    );
  });

  it('supports an empty nickname list', () => {
    const fixture = TestBed.createComponent(NicknameEditorComponent);
    fixture.componentRef.setInput('values', []);
    fixture.detectChanges();

    expect(fixture.componentInstance.getNicknames().length).toBe(0);
    expect(fixture.componentInstance.canSave).toBe(true);
  });

  it('emits create nickname data from the create dialog', () => {
    const fixture = TestBed.createComponent(NicknameEditorComponent);
    const dialog = TestBed.inject(MatDialog);
    const emitted: NicknameCreateDto[] = [];

    vi.spyOn(dialog, 'open').mockReturnValue({
      afterClosed: () =>
        of({
          buildingName: '30 St Mary Axe',
          name: 'anchor',
          info: 'Created with explicit info.',
        }),
    } as never);

    fixture.componentInstance.createNickname.subscribe((value) => {
      emitted.push(value);
    });

    fixture.componentInstance.openCreateNicknameDialog();

    expect(emitted).toEqual([
      {
        buildingName: '30 St Mary Axe',
        name: 'anchor',
        info: 'Created with explicit info.',
      },
    ]);
  });

  it('emits reusable editor state after validation changes', async () => {
    const fixture = TestBed.createComponent(NicknameEditorComponent);
    const states: boolean[] = [];

    fixture.componentInstance.stateChange.subscribe((state) => {
      states.push(state.canSave);
    });

    fixture.componentRef.setInput('values', ['atrium']);
    fixture.detectChanges();

    await waitForAsyncValidation();

    expect(states).toContain(true);
  });
});
