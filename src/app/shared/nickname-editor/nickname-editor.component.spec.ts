import { TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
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

  it('supports an empty nickname list', () => {
    const fixture = TestBed.createComponent(NicknameEditorComponent);
    fixture.componentRef.setInput('values', []);
    fixture.detectChanges();

    expect(fixture.componentInstance.getNicknames().length).toBe(0);
    expect(fixture.componentInstance.canSave).toBe(true);
  });

  it('adds a valid nickname from the input above the table', async () => {
    const fixture = TestBed.createComponent(NicknameEditorComponent);
    fixture.componentRef.setInput('values', []);
    fixture.detectChanges();

    fixture.componentInstance.addForm.controls.name.setValue('anchor');
    fixture.componentInstance.addForm.controls.info.setValue('Created with explicit info.');
    fixture.detectChanges();

    await waitForAsyncValidation();
    fixture.detectChanges();

    expect(fixture.componentInstance.canAdd).toBe(true);

    fixture.componentInstance.addNickname();
    await waitForAsyncValidation();
    fixture.detectChanges();

    expect(fixture.componentInstance.getNicknames().map((nickname) => nickname.name)).toEqual([
      'anchor',
    ]);
    expect(fixture.componentInstance.getNicknames()[0]?.info).toBe('Created with explicit info.');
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
