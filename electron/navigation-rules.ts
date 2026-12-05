/**
 * Rules for the browser's own Back and Forward commands.
 *
 * Kryvex has two unrelated kinds of navigation: the shell's routes (Home,
 * Services, one service in front) and each service page's own history. A mouse
 * back button is a *browser* command, so it belongs to the second one. The rules
 * live here, away from Electron, because the mapping, the "is there anywhere to
 * go" test and the guard against one press arriving twice are what has to stay
 * right — not the window object they are read from.
 */

/** One step through a single page's history. */
export type ServiceHistoryStep = 'back' | 'forward';

/** Windows sends these through `app-command`, from a mouse or from Alt+arrow. */
const APP_COMMANDS: Record<string, ServiceHistoryStep> = {
  'browser-backward': 'back',
  'browser-forward': 'forward',
};

/**
 * Keys Chromium can deliver for the same physical buttons when the message
 * reaches the renderer instead of the window. UI Events names them exactly this
 * way, and they are matched case-insensitively because an older engine reports
 * `BrowserBack` and a newer one may not.
 */
const KEYS: Record<string, ServiceHistoryStep> = {
  browserback: 'back',
  browserforward: 'forward',
};

export function historyStepFromAppCommand(command: unknown): ServiceHistoryStep | null {
  return typeof command === 'string' ? (APP_COMMANDS[command.toLowerCase()] ?? null) : null;
}

export function historyStepFromKey(key: unknown): ServiceHistoryStep | null {
  return typeof key === 'string' ? (KEYS[key.toLowerCase()] ?? null) : null;
}

/**
 * Whether a page can take the step at all. A page at the end of its history is
 * where a browser does nothing: it must never fall back to the application's
 * own navigation, which is what used to switch services.
 */
export function canStep(
  step: ServiceHistoryStep,
  history: { canGoBack: boolean; canGoForward: boolean },
): boolean {
  return step === 'back' ? history.canGoBack : history.canGoForward;
}

/** How long two reports of the same press count as one. */
export const REPEAT_WINDOW_MS = 160;

/**
 * One press of a mouse button can arrive twice: as the window's app command and
 * as a key event in the focused page. The second report is dropped instead of
 * stepping the page twice.
 */
export function isRepeat(now: number, last: number, windowMs = REPEAT_WINDOW_MS): boolean {
  if (!Number.isFinite(now) || !Number.isFinite(last)) return false;
  const gap = now - last;
  return gap >= 0 && gap < windowMs;
}
