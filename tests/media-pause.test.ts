import { describe, expect, it } from 'vitest';
import {
  controlScript,
  dockGuardScript,
  mergeMediaSamples,
  needsPauseLock,
  nextPauseIntent,
  parseMediaSample,
  pauseLockScript,
  type MediaSample,
} from '../electron/media-rules';

/**
 * A small stand-in for a page, enough for the scripts that run inside a guest.
 *
 * The scripts only use three globals (`window`, `document` and `setTimeout`),
 * so a page is a listener map, a list of media elements and one transport
 * button. `dispatch` calls the document's listeners the way the capture phase
 * does for an event whose target is a child, which is the property the pause
 * guard relies on: it is installed once on the document and never on an
 * element, so an element a player inserts later is still covered.
 */

interface FakeButton {
  className: string;
  getAttribute(name: string): string | null;
  click(): void;
}

class FakeMedia {
  paused = true;
  ended = false;
  currentTime = 0;
  duration = 30;
  volume = 1;
  playCalls = 0;
  pauseCalls = 0;

  constructor(private readonly page: FakePage) {}

  getAttribute(): string | null {
    return null;
  }

  play(): Promise<void> {
    this.playCalls += 1;
    this.paused = false;
    // A real element fires `play` after `paused` becomes false, which is why a
    // pause inside the listener sticks.
    this.page.dispatch('play', this);
    return Promise.resolve();
  }

  pause(): void {
    this.pauseCalls += 1;
    if (this.paused) return;
    this.paused = true;
    this.page.dispatch('pause', this);
  }
}

class FakePage {
  readonly window: Record<string, unknown> = {};
  readonly media: FakeMedia[] = [];
  readonly document: Record<string, unknown>;
  private listeners = new Map<string, Array<(event: FakeEvent) => void>>();
  private button: FakeButton | null = null;

  constructor() {
    this.document = {
      title: 'Tone Lab',
      addEventListener: (type: string, fn: (event: FakeEvent) => void) => {
        const list = this.listeners.get(type) ?? [];
        list.push(fn);
        this.listeners.set(type, list);
      },
      removeEventListener: (type: string, fn: (event: FakeEvent) => void) => {
        const list = this.listeners.get(type) ?? [];
        this.listeners.set(
          type,
          list.filter(item => item !== fn),
        );
      },
      querySelectorAll: () => this.media.slice(),
      querySelector: (selector: string) =>
        selector === 'video, audio' ? (this.media[0] ?? null) : this.button,
    };
  }

  addMedia(): FakeMedia {
    const media = new FakeMedia(this);
    this.media.push(media);
    return media;
  }

  setButton(button: FakeButton): void {
    this.button = button;
  }

  dispatch(type: string, target: unknown): void {
    for (const fn of this.listeners.get(type) ?? []) {
      fn({ type, target, isTrusted: false });
    }
  }

  /** A real click or keypress in the page, which the scripts trust. */
  gesture(type = 'pointerdown'): void {
    for (const fn of this.listeners.get(type) ?? []) {
      fn({ type, target: this.document, isTrusted: true });
    }
  }

  /** Evaluates one of the rule scripts against this page. */
  evaluate(script: string): Promise<unknown> {
    const factory = new Function(
      'window',
      'document',
      'setTimeout',
      `return (${script})`,
    ) as (win: unknown, doc: unknown, timer: (fn: () => void, ms?: number) => number) => unknown;
    // Sleeps inside the scripts resolve at once: the assertions are about order,
    // not about waiting a quarter of a second per case.
    const immediate = (fn: () => void) => {
      fn();
      return 0;
    };
    return Promise.resolve(factory(this.window, this.document, immediate));
  }
}

interface FakeEvent {
  type: string;
  target: unknown;
  isTrusted: boolean;
}

function buttonWith(label: string, onClick: () => void): FakeButton {
  return {
    className: '',
    getAttribute: (name: string) => (name === 'title' ? label : null),
    click: onClick,
  };
}

function sampleOf(raw: Record<string, unknown>): MediaSample {
  const sample = parseMediaSample(raw);
  if (!sample) throw new Error('the sample should parse');
  return sample;
}

describe('explicit pause', () => {
  it('stops every element and holds against the next autoplay', async () => {
    const page = new FakePage();
    const first = page.addMedia();
    const second = page.addMedia();
    first.play();
    second.play();
    expect(first.paused).toBe(false);

    expect(await page.evaluate(controlScript('https://example.com/audio', 'pause'))).toBe(true);
    expect(first.paused).toBe(true);
    expect(second.paused).toBe(true);
    expect((page.window.__kryvexMediaPause as { on: boolean }).on).toBe(true);

    // The site starts the clip again on its own; nothing in the page agrees.
    first.play();
    expect(first.paused).toBe(true);
  });

  it('a toggle that would start playback still ends paused', async () => {
    const page = new FakePage();
    const media = page.addMedia();
    // The dock thought the clip was playing, so this is the site's Pause
    // button, but pressing it here starts playback. The command must not
    // depend on the button doing the right thing.
    page.setButton(buttonWith('Pause (k)', () => void media.play()));
    expect(await page.evaluate(controlScript('https://www.youtube.com/watch?v=1', 'pause'))).toBe(
      true,
    );
    expect(media.paused).toBe(true);
  });

  it('does not press a control that advertises playback', async () => {
    const page = new FakePage();
    const media = page.addMedia();
    media.play();
    page.setButton(buttonWith('Play (k)', () => void media.play()));
    await page.evaluate(controlScript('https://www.youtube.com/watch?v=1', 'pause'));
    expect(media.playCalls).toBe(1);
    expect(media.paused).toBe(true);
  });

  it('covers an element the player inserts after the pause', async () => {
    const page = new FakePage();
    await page.evaluate(controlScript('https://example.com/audio', 'pause'));
    const later = page.addMedia();
    later.play();
    expect(later.paused).toBe(true);
  });

  it('a fresh document is paused by the lock and released by it', async () => {
    const page = new FakePage();
    const media = page.addMedia();
    media.play();

    expect(await page.evaluate(pauseLockScript(true))).toBe(true);
    expect(media.paused).toBe(true);
    media.play();
    expect(media.paused).toBe(true);

    expect(await page.evaluate(pauseLockScript(false))).toBe(false);
    media.play();
    expect(media.paused).toBe(false);
  });

  it('a programmatic click cannot lift the lock the user set', async () => {
    const page = new FakePage();
    const media = page.addMedia();
    await page.evaluate(controlScript('https://example.com/audio', 'pause'));
    // This is what the dock's own button click looks like in the page.
    page.dispatch('click', page.document);
    media.play();
    expect(media.paused).toBe(true);
  });

  it('a real click in the page is the user asking for sound', async () => {
    const page = new FakePage();
    const media = page.addMedia();
    await page.evaluate(controlScript('https://example.com/audio', 'pause'));
    page.gesture('pointerdown');
    media.play();
    expect(media.paused).toBe(false);
    expect((page.window.__kryvexMediaPause as { on: boolean }).on).toBe(false);
  });

  it('repeat does not restart a clip the user paused', async () => {
    const page = new FakePage();
    const media = page.addMedia();
    await page.evaluate(dockGuardScript(1, true));
    await page.evaluate(pauseLockScript(true));

    page.dispatch('ended', media);
    expect(media.playCalls).toBe(0);

    await page.evaluate(pauseLockScript(false));
    page.dispatch('ended', media);
    expect(media.playCalls).toBe(1);
  });
});

describe('explicit play', () => {
  it('clears the lock and starts the element', async () => {
    const page = new FakePage();
    const media = page.addMedia();
    media.play();
    await page.evaluate(controlScript('https://example.com/audio', 'pause'));
    expect(media.paused).toBe(true);

    expect(await page.evaluate(controlScript('https://example.com/audio', 'play'))).toBe(true);
    expect(media.paused).toBe(false);
    expect((page.window.__kryvexMediaPause as { on: boolean }).on).toBe(false);

    // Nothing is left behind to stop the next track.
    media.pause();
    media.play();
    expect(media.paused).toBe(false);
  });

  it('leaves a page that resumes on its own alone', async () => {
    const page = new FakePage();
    const media = page.addMedia();
    page.setButton(buttonWith('Play', () => void media.play()));
    expect(await page.evaluate(controlScript('https://open.spotify.com/album/1', 'play'))).toBe(
      true,
    );
    expect(media.paused).toBe(false);
  });
});

describe('pause intent', () => {
  it('holds while the page still carries the lock', () => {
    expect(nextPauseIntent(true, sampleOf({ playing: false, locked: true }))).toBe(true);
    expect(nextPauseIntent(true, sampleOf({ playing: true, locked: true }))).toBe(true);
  });

  it('is kept when a rebuilt document started playing without the lock', () => {
    // A navigation makes a new document with no lock in it, and a player
    // resumes there on its own. That is not the user resuming: dropping the
    // intent here is how an explicit pause used to evaporate on the way through
    // a service, so the lock is written again instead.
    expect(nextPauseIntent(true, sampleOf({ playing: true, locked: false }))).toBe(true);
    expect(nextPauseIntent(true, sampleOf({ playing: false, locked: false }))).toBe(true);
  });

  it('is dropped only when the page itself let go', () => {
    expect(
      nextPauseIntent(true, sampleOf({ playing: true, lockPresent: true, released: true })),
    ).toBe(false);
    // A page still held by its own pause has not released anything.
    expect(
      nextPauseIntent(true, sampleOf({ playing: false, lockPresent: true, released: false })),
    ).toBe(true);
  });

  it('is never invented for a service that was not paused', () => {
    expect(nextPauseIntent(false, sampleOf({ playing: true, locked: true }))).toBe(false);
    expect(needsPauseLock(false, sampleOf({ playing: true, locked: false }))).toBe(false);
  });

  it('asks for the lock only when the page does not have it', () => {
    expect(needsPauseLock(true, sampleOf({ playing: false, locked: false }))).toBe(true);
    expect(needsPauseLock(true, sampleOf({ playing: false, locked: true }))).toBe(false);
  });
});

describe('automatic pause', () => {
  it('holds a parked service without becoming the user\u2019s pause', async () => {
    const page = new FakePage();
    const media = page.addMedia();
    media.play();

    expect(await page.evaluate(pauseLockScript(false, true))).toBe(true);
    expect(media.paused).toBe(true);
    const lock = page.window.__kryvexMediaPause as {
      on: boolean;
      explicit: boolean;
      auto: boolean;
    };
    expect(lock.auto).toBe(true);
    expect(lock.explicit).toBe(false);

    // The service came back to the front: only the policy is lifted, and
    // whatever the page does next is its own business again.
    expect(await page.evaluate(pauseLockScript(false, false))).toBe(false);
    media.play();
    expect(media.paused).toBe(false);
  });

  it('survives a resume inside the page, because the service is still hidden', async () => {
    const page = new FakePage();
    const media = page.addMedia();
    await page.evaluate(pauseLockScript(true, true));

    // A real click in the page is the user asking for sound; it ends the
    // explicit pause and leaves the park alone.
    page.gesture('pointerdown');
    media.play();
    expect(media.paused).toBe(true);
    const lock = page.window.__kryvexMediaPause as { explicit: boolean; auto: boolean };
    expect(lock.explicit).toBe(false);
    expect(lock.auto).toBe(true);
  });

  it('cannot lift a pause the user asked for', async () => {
    const page = new FakePage();
    const media = page.addMedia();
    await page.evaluate(pauseLockScript(true, true));
    // The service is shown again; the user's own pause is untouched.
    await page.evaluate(pauseLockScript(true, false));
    media.play();
    expect(media.paused).toBe(true);
    expect((page.window.__kryvexMediaPause as { on: boolean }).on).toBe(true);
  });

  it('releases a parked page without touching what is playing', async () => {
    const page = new FakePage();
    const media = page.addMedia();
    media.play();
    await page.evaluate(pauseLockScript(false, true));
    const parkCalls = media.pauseCalls;
    expect(media.paused).toBe(true);
    // The service comes back: the hold is released and nothing is paused again.
    await page.evaluate(pauseLockScript(false, false));
    expect(media.pauseCalls).toBe(parkCalls);
    media.play();
    expect(media.paused).toBe(false);
  });
});

describe('a module is several documents', () => {
  it('takes playback from any frame and the lock from all of them', () => {
    const merged = mergeMediaSamples([
      sampleOf({ title: 'Top page', playing: false, locked: false, lockPresent: true, released: true }),
      sampleOf({ title: 'Embedded player', playing: true, locked: true, duration: 90 }),
    ]);
    expect(merged?.playing).toBe(true);
    expect(merged?.locked).toBe(true);
    expect(merged?.title).toBe('Embedded player');
    expect(merged?.duration).toBe(90);
    expect(merged?.released).toBe(true);
  });

  it('has no answer when no document reported one', () => {
    expect(mergeMediaSamples([])).toBeNull();
  });
});

describe('lock-aware scripts', () => {
  it('reports the lock in a sample, and nothing else as locked', () => {
    expect(sampleOf({ locked: true }).locked).toBe(true);
    expect(sampleOf({ playing: true }).locked).toBe(false);
    expect(sampleOf({ locked: 'yes' }).locked).toBe(false);
  });

  it('parses as JavaScript', () => {
    for (const script of [
      controlScript('https://www.youtube.com', 'play'),
      controlScript('https://example.com', 'pause'),
      pauseLockScript(true),
      pauseLockScript(false),
      pauseLockScript(false, true),
    ]) {
      const factory = new Function(`return ${script}`);
      expect(typeof factory).toBe('function');
    }
  });
});
