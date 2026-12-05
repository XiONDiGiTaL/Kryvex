/**
 * Rules for the service media dock.
 *
 * Kryvex does not own the audio when YouTube, Spotify or SoundCloud is playing
 * inside a service frame: the page does. The main process only reads what the
 * page's Media Session reports and, when the user presses a dock button, sends
 * one small script back into that guest. Everything here is pure so the
 * selectors, limits and sanitizing can be tested without Electron.
 *
 * An explicit pause is the one command that has to outlast the page. A site can
 * autoplay the next clip, resume when it is focused again, or replace its media
 * element on every track. So the pause script leaves two things behind: a lock
 * (`window.__kryvexMediaPause.on`) that the main process also remembers for the
 * service, and a document-level `play` guard that holds media down until the
 * user asks for playback again, from the dock or from the page's own controls.
 *
 * The lock carries two separate reasons, never one flag for both:
 *
 * - `explicit` — the user pressed Pause on the dock. It stays until they press
 *   Play, and nothing automatic may clear it.
 * - `auto` — this service is set to pause while it is hidden and it is hidden.
 *   It is the shell's policy, not the user's pause, and showing the service
 *   again is what lifts it.
 *
 * `on` is only ever the sum of the two. Keeping them apart is what stops a
 * policy from turning into a pause the user did not ask for, and a user's pause
 * from being cleared by a view becoming visible.
 */

export type MediaAction = 'play' | 'pause' | 'next' | 'previous';

export const MEDIA_ACTIONS: MediaAction[] = ['play', 'pause', 'next', 'previous'];

export function isMediaAction(value: unknown): value is MediaAction {
  return typeof value === 'string' && (MEDIA_ACTIONS as string[]).includes(value);
}

const MAX_TEXT = 180;
const MAX_ART = 2048;

/**
 * How long after a real click or keypress a `play` still counts as the user
 * asking for it. Long enough to cover the gap between pressing a player's own
 * button and the element starting, short enough that a site's delayed autoplay
 * cannot ride on an unrelated click.
 */
const GESTURE_WINDOW_MS = 1200;

/**
 * Words a transport button uses while it means "pause". SoundCloud marks the
 * playing state with a class rather than a label, which is why `playing` is in
 * the list.
 */
const PAUSE_WORDS = 'pause|pausier|pausa|anhalten|duraklat|playing';
/** Words it uses while it means "play", across the languages the UI ships. */
const PLAY_WORDS = 'play|abspielen|wiedergabe|lecture|reanudar|reproducir|oynat';

export function cleanText(value: unknown): string {
  if (typeof value !== 'string') return '';
  const flat = value.replace(/\s+/g, ' ').trim();
  return flat.length > MAX_TEXT ? `${flat.slice(0, MAX_TEXT - 1)}…` : flat;
}

/** Artwork must be a real https image; a page cannot smuggle another scheme in. */
export function cleanArtwork(value: unknown): string {
  if (typeof value !== 'string' || value.length > MAX_ART) return '';
  try {
    const url = new URL(value);
    return url.protocol === 'https:' ? url.toString() : '';
  } catch {
    return '';
  }
}

export interface MediaSample {
  title: string;
  artist: string;
  artwork: string;
  playing: boolean;
  position: number;
  duration: number;
  /** The page still holds a pause lock the dock wrote into it. */
  locked: boolean;
  /** The lock object exists in this document at all. */
  lockPresent: boolean;
  /**
   * The lock exists and its explicit half is off: this page let go on purpose
   * (its own Play button, a keyboard shortcut), so the user resumed there.
   */
  released: boolean;
}

/**
 * Reads the page's own Media Session first, then falls back to the visible
 * player chrome. The fallbacks matter because YouTube sets metadata a beat
 * after playback starts, and a channel page may never set it at all.
 *
 * The playing element is the first one that is actually running, not simply the
 * first one in the document: a page can hold an idle background element ahead
 * of the one the user is listening to, and a dock that read that one would show
 * Pause for silence or Play over sound.
 */
export function sampleScript(): string {
  return `(() => {
  const pick = value => (typeof value === 'string' ? value : '');
  const meta = navigator.mediaSession && navigator.mediaSession.metadata;
  const artwork = meta && Array.isArray(meta.artwork) && meta.artwork.length
    ? meta.artwork[meta.artwork.length - 1].src
    : '';
  const elements = Array.from(document.querySelectorAll('video, audio'));
  const media = elements.find(item => !item.paused && !item.ended) || elements[0] || null;
  const heading = document.querySelector(
    'h1.ytd-watch-metadata yt-formatted-string, ytd-watch-metadata h1, #title h1 yt-formatted-string',
  );
  const channel = document.querySelector(
    '#owner #channel-name a, ytd-channel-name a, [data-testid="context-item-info-artist"]',
  );
  const title = pick(meta && meta.title)
    || (heading && pick(heading.textContent))
    || pick(document.title).replace(/\\s*[-–]\\s*YouTube$/, '');
  const lock = window.__kryvexMediaPause;
  return {
    title,
    artist: pick(meta && meta.artist) || (channel && pick(channel.textContent)),
    artwork,
    playing: Boolean(media && !media.paused && !media.ended),
    position: media && Number.isFinite(media.currentTime) ? media.currentTime : 0,
    duration: media && Number.isFinite(media.duration) ? media.duration : 0,
    locked: Boolean(lock && lock.on),
    lockPresent: Boolean(lock),
    released: Boolean(lock && !lock.explicit),
  };
})()`;
}

export function parseMediaSample(raw: unknown): MediaSample | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const source = raw as Record<string, unknown>;
  return {
    title: cleanText(source.title),
    artist: cleanText(source.artist),
    artwork: cleanArtwork(source.artwork),
    playing: source.playing === true,
    position:
      typeof source.position === 'number' && Number.isFinite(source.position) && source.position >= 0
        ? Math.round(source.position)
        : 0,
    duration:
      typeof source.duration === 'number' && Number.isFinite(source.duration) && source.duration > 0
        ? Math.round(source.duration)
        : 0,
    locked: source.locked === true,
    lockPresent: source.lockPresent === true,
    released: source.released === true,
  };
}

/**
 * One page is often several documents: a service can embed its player, and a
 * blog can hold a video in a frame. The dock needs one answer for the module.
 *
 * The element that is actually playing leads, because its title, artwork and
 * position are the ones the user is listening to. `locked` and `released` are
 * summed across documents, so a frame that lost its lock is still noticed while
 * the top document holds one.
 */
export function mergeMediaSamples(samples: MediaSample[]): MediaSample | null {
  const lead =
    samples.find(sample => sample.playing) ??
    samples.find(sample => sample.duration > 0) ??
    samples[0];
  if (!lead) return null;
  return {
    title: lead.title,
    artist: lead.artist,
    artwork: lead.artwork,
    playing: samples.some(sample => sample.playing),
    position: lead.position,
    duration: lead.duration,
    locked: samples.some(sample => sample.locked),
    lockPresent: samples.some(sample => sample.lockPresent),
    released: samples.some(sample => sample.lockPresent && sample.released),
  };
}

/**
 * What the remembered pause means after reading the page again.
 *
 * The intent is never dropped because a page happens to be playing: a document
 * that was rebuilt by a navigation starts silent, autoplays its next clip and
 * has no lock yet, and treating that as "the user resumed" is how an explicit
 * pause used to evaporate on the way through a service. Only the page itself
 * can end the pause, and it says so by clearing its own explicit flag — which is
 * what a real click or keypress in it does.
 */
export function nextPauseIntent(intent: boolean, sample: MediaSample): boolean {
  if (!intent) return false;
  return !(sample.lockPresent && sample.released);
}

/** Whether the page still needs the lock written into it. */
export function needsPauseLock(intent: boolean, sample: MediaSample): boolean {
  return intent && !sample.locked;
}

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./i, '').toLowerCase();
  } catch {
    return '';
  }
}

function isHost(host: string, domain: string): boolean {
  return host === domain || host.endsWith(`.${domain}`);
}

const SELECTORS = {
  youtube: {
    play: '.ytp-play-button, .ytp-play-pause-button',
    pause: '.ytp-play-button, .ytp-play-pause-button',
    next: '.ytp-next-button, .ytp-next-button.ytp-button',
    previous: '.ytp-prev-button, .ytp-prev-button.ytp-button',
  },
  spotify: {
    play: '[data-testid="control-button-playpause"]',
    pause: '[data-testid="control-button-playpause"]',
    next: '[data-testid="control-button-skip-forward"]',
    previous: '[data-testid="control-button-skip-back"]',
  },
  soundcloud: {
    play: '.playControl, .playButton',
    pause: '.playControl, .playButton',
    next: '.skipControl__next',
    previous: '.skipControl__previous',
  },
} as const;

/** The site's own transport control, when the host is one this app knows. */
function selectorFor(url: string, action: MediaAction): string {
  const host = hostOf(url);
  const family: keyof typeof SELECTORS | null = isHost(host, 'youtube.com')
    ? 'youtube'
    : isHost(host, 'spotify.com')
      ? 'spotify'
      : isHost(host, 'soundcloud.com')
        ? 'soundcloud'
        : null;
  return family ? SELECTORS[family][action] : '';
}

/**
 * The page-side half of an explicit pause, shared by the lock script and the
 * pause command so both leave exactly the same state behind.
 *
 * - `lock.on` is the intent. The main process keeps its own copy per service,
 *   so it can write this back into a page that navigated.
 * - The `play` guard is on the document, in the capture phase, so it sees an
 *   element the player inserted a moment ago as well as the one it replaced.
 * - A real click or keypress in the page is the user asking for sound, so it
 *   lifts the lock instead of being cancelled. The dock clicks the site's own
 *   button programmatically; `isTrusted` is false for that, so a click this
 *   script makes cannot unlock what the user paused.
 */
const LOCK_SETUP = `const lock = window.__kryvexMediaPause
    || (window.__kryvexMediaPause = {
      explicit: false,
      auto: false,
      on: false,
      at: 0,
      gestureAt: 0,
      installed: false,
    });
  // A document that only carries the old single flag is read as an explicit
  // pause: that is the only reason the earlier script ever wrote one.
  if (typeof lock.explicit !== 'boolean') lock.explicit = Boolean(lock.on);
  if (typeof lock.auto !== 'boolean') lock.auto = false;
  const settle = () => {
    lock.on = Boolean(lock.explicit || lock.auto);
    return lock.on;
  };
  const stopMedia = media => {
    try {
      if (media && typeof media.pause === 'function' && !media.paused) media.pause();
    } catch (error) {
      /* a page can freeze its element; nothing here may throw */
    }
  };
  const pauseEverything = () => document.querySelectorAll('video, audio').forEach(stopMedia);
  if (!lock.installed) {
    lock.installed = true;
    const noteGesture = event => {
      if (event && event.isTrusted) lock.gestureAt = Date.now();
    };
    ['pointerdown', 'keydown', 'click'].forEach(type =>
      document.addEventListener(type, noteGesture, true),
    );
    const guard = event => {
      const media = event.target;
      if (!lock.on || !media || typeof media.pause !== 'function') return;
      if (lock.gestureAt && Date.now() - lock.gestureAt < ${GESTURE_WINDOW_MS}) {
        // A real click or keypress in the page is the user asking for sound, so
        // the explicit half goes. A service that is hidden and set to pause
        // while hidden keeps its own reason and stays quiet.
        lock.explicit = false;
        settle();
      }
      if (!lock.on) return;
      stopMedia(media);
    };
    document.addEventListener('play', guard, true);
    document.addEventListener('playing', guard, true);
  }`;

/** Reads a transport button's own words, so the wrong direction is not clicked. */
const LABEL_READER = `const reading = node => {
    if (!node || typeof node.getAttribute !== 'function') return '';
    const attribute = name => node.getAttribute(name) || '';
    const className = typeof node.className === 'string' ? node.className : '';
    return [attribute('aria-label'), attribute('title'), attribute('data-title-no-tooltip'), className]
      .join(' ')
      .toLowerCase();
  };
  const says = (node, words) => new RegExp(words).test(reading(node));`;

/**
 * Pause, resolved. The lock goes on first, every element is stopped, the site's
 * own control is pressed only when it advertises playback, and everything is
 * stopped again after it had its chance. A stale dock state therefore cannot
 * turn this into a play, and a site that toggles the wrong way is corrected.
 */
function pauseControlScript(selector: string): string {
  return `(async () => {
  ${LOCK_SETUP}
  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
  ${LABEL_READER}
  lock.explicit = true;
  lock.at = Date.now();
  settle();
  pauseEverything();
  const selector = ${JSON.stringify(selector)};
  const button = selector ? document.querySelector(selector) : null;
  if (button && typeof button.click === 'function' && says(button, ${JSON.stringify(PAUSE_WORDS)})) {
    try {
      button.click();
    } catch (error) {
      /* a dead button is not a reason to keep playing */
    }
  }
  await sleep(250);
  pauseEverything();
  return true;
})()`;
}

/**
 * Play, resolved. The lock goes off before anything is clicked, so the guard
 * this app installed cannot cancel the very playback the user asked for. The
 * site's control is pressed when it advertises play, and if the page is still
 * silent a moment later the element is played directly.
 */
function resumeControlScript(selector: string): string {
  return `(async () => {
  ${LOCK_SETUP}
  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
  ${LABEL_READER}
  // Play is the user's answer to their own pause, so only the explicit half is
  // cleared. A service that is hidden and set to pause while hidden is not
  // playing silently just because its dock was pressed.
  lock.explicit = false;
  settle();
  const selector = ${JSON.stringify(selector)};
  const button = selector ? document.querySelector(selector) : null;
  if (
    button
    && typeof button.click === 'function'
    && !says(button, ${JSON.stringify(PAUSE_WORDS)})
    && says(button, ${JSON.stringify(PLAY_WORDS)})
  ) {
    try {
      button.click();
    } catch (error) {
      /* the element below is the fallback */
    }
  }
  const playing = () =>
    Array.from(document.querySelectorAll('video, audio')).some(media => !media.paused && !media.ended);
  await sleep(320);
  if (!playing()) {
    const media = document.querySelector('video, audio');
    if (media) {
      try {
        const attempt = media.play();
        if (attempt && typeof attempt.catch === 'function') await attempt.catch(() => undefined);
      } catch (error) {
        /* an element that refuses stays paused, and the dock keeps saying so */
      }
    }
  }
  await sleep(120);
  return playing();
})()`;
}

/**
 * One script per action. play and pause are resolved instead of clicked,
 * because the dock's idea of the state can be a few seconds old and a site's
 * transport button is a toggle.
 */
export function controlScript(url: string, action: MediaAction): string {
  const selector = selectorFor(url, action);
  if (action === 'pause') return pauseControlScript(selector);
  if (action === 'play') return resumeControlScript(selector);
  return `(() => {
  const selector = ${JSON.stringify(selector)};
  const button = selector ? document.querySelector(selector) : null;
  if (button && typeof button.click === 'function') { button.click(); return true; }
  return false;
})()`;
}

/**
 * Writes both halves of the pause lock into a page.
 *
 * `explicit` is the user's Pause; `auto` is the shell's pause-while-hidden
 * policy for this service. Either one holds, `on` is their sum, and writing
 * "off" releases the hold without touching whatever is playing. Returns the
 * state the page now reports, which is how the main process learns whether its
 * copy of the intent reached this document.
 */
export function pauseLockScript(explicit: unknown, auto: unknown = false): string {
  return `(() => {
  ${LOCK_SETUP}
  lock.explicit = ${explicit === true};
  lock.auto = ${auto === true};
  lock.at = Date.now();
  if (settle()) pauseEverything();
  return lock.on;
})()`;
}

/**
 * Volume for page-owned media. A slider value is a fraction, never a boost and
 * never NaN; a missing value means "the page's own volume".
 */
export function clampPageVolume(value: unknown): number {
  const number = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(number)) return 1;
  return Math.max(0, Math.min(1, number));
}

/**
 * One guard per service page. Single-page players replace their media element
 * on every track, so a listener attached to the element goes deaf after one
 * song; the document-level capture survives the swap.
 *
 * - `play` re-applies the chosen volume, because a new element starts at 1.
 * - `ended` restarts the same clip when repeat is on. When the page refuses
 *   (a player that has already navigated away), it reloads instead, which is
 *   the behaviour a looped YouTube tab is expected to have.
 * - A clip the user paused is never restarted: repeat is a preference about
 *   what happens at the end of playback, not a reason to override the pause.
 */
export function dockGuardScript(volume: unknown, repeat: unknown): string {
  const state = JSON.stringify({
    volume: clampPageVolume(volume),
    repeat: repeat === true,
  });
  return `(() => {
  const state = ${state};
  window.__kryvexDock = state;
  const apply = media => {
    try {
      if (media && typeof media.volume === 'number') media.volume = state.volume;
    } catch {
      /* a page can expose a read-only element */
    }
  };
  document.querySelectorAll('video, audio').forEach(apply);
  if (!window.__kryvexDockGuard) {
    window.__kryvexDockGuard = true;
    document.addEventListener('play', event => apply(event.target), true);
    document.addEventListener('ended', event => {
      const media = event.target;
      const now = window.__kryvexDock;
      const pause = window.__kryvexMediaPause;
      if (!now || !now.repeat || !media) return;
      if (pause && pause.on) return;
      try {
        media.currentTime = 0;
        const attempt = media.play();
        if (attempt && typeof attempt.catch === 'function') {
          attempt.catch(() => {
            try { location.reload(); } catch { /* the page is already gone */ }
          });
        }
      } catch {
        try { location.reload(); } catch { /* the page is already gone */ }
      }
    }, true);
  }
  return true;
})()`;
}

/** A short, stable title for the dock when a page never sets one. */
export function mediaTitle(state: { title: string; artist: string; url: string }): string {
  if (state.title) return state.title;
  if (state.artist) return state.artist;
  const host = hostOf(state.url);
  return host ? host : 'Media';
}
