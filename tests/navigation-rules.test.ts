import { describe, expect, it } from 'vitest';
import {
  REPEAT_WINDOW_MS,
  canStep,
  historyStepFromAppCommand,
  historyStepFromKey,
  isRepeat,
} from '../electron/navigation-rules';

describe('browser navigation commands', () => {
  it('maps the command Windows sends for the mouse buttons', () => {
    expect(historyStepFromAppCommand('browser-backward')).toBe('back');
    expect(historyStepFromAppCommand('browser-forward')).toBe('forward');
    expect(historyStepFromAppCommand('BROWSER-BACKWARD')).toBe('back');
  });

  it('ignores every other app command', () => {
    expect(historyStepFromAppCommand('media-play')).toBeNull();
    expect(historyStepFromAppCommand('browser-home')).toBeNull();
    expect(historyStepFromAppCommand(undefined)).toBeNull();
    expect(historyStepFromAppCommand(7)).toBeNull();
  });

  it('maps the key Chromium can deliver to the page instead', () => {
    expect(historyStepFromKey('BrowserBack')).toBe('back');
    expect(historyStepFromKey('BrowserForward')).toBe('forward');
    expect(historyStepFromKey('browserback')).toBe('back');
    expect(historyStepFromKey('ArrowLeft')).toBeNull();
    expect(historyStepFromKey(null)).toBeNull();
  });

  it('steps only where the page has somewhere to go', () => {
    const start = { canGoBack: false, canGoForward: false };
    expect(canStep('back', start)).toBe(false);
    expect(canStep('forward', start)).toBe(false);
    expect(canStep('back', { canGoBack: true, canGoForward: false })).toBe(true);
    expect(canStep('forward', { canGoBack: false, canGoForward: true })).toBe(true);
  });

  it('treats two reports of one press as one step', () => {
    expect(isRepeat(1_000, 900)).toBe(true);
    expect(isRepeat(1_000, 1_000)).toBe(true);
    expect(isRepeat(1_000, 1_000 - REPEAT_WINDOW_MS)).toBe(false);
    expect(isRepeat(1_000, 400)).toBe(false);
    // A clock that went backwards is not a repeat of anything.
    expect(isRepeat(900, 1_000)).toBe(false);
    expect(isRepeat(Number.NaN, 1)).toBe(false);
  });
});
