import { webContents, type BrowserWindow, type WebContents, type WebFrameMain } from 'electron';
import { serviceSessions } from './service-sessions';
import {
  clampPageVolume,
  controlScript,
  dockGuardScript,
  isMediaAction,
  mergeMediaSamples,
  needsPauseLock,
  nextPauseIntent,
  parseMediaSample,
  pauseLockScript,
  sampleScript,
  type MediaAction,
  type MediaSample,
} from './media-rules';
import type { ServiceMediaEvent, ServiceMediaState } from './types';

const SAMPLE_MS = 4000;

/**
 * Listens to service guests that are playing something and relays a small,
 * sanitized state to the shell. Audio itself never leaves the page; the dock is
 * a remote control, not a second decoder.
 */
class MediaTracker {
  private win: BrowserWindow | null = null;
  private states = new Map<number, ServiceMediaState>();
  private timers = new Map<number, NodeJS.Timeout>();
  private pending = new Set<number>();
  /**
   * Volume and repeat apply to page-owned media. They start unset so a page
   * keeps whatever volume its own player chose until the user touches the
   * dock; after that every guest gets the guard, including future tracks.
   */
  private pageVolume = 1;
  private pageRepeat = false;
  private pageTouched = false;
  /**
   * Services the user paused from the dock, keyed by partition.
   *
   * The partition is the stable identity: a guest keeps it across navigation,
   * and a frame that is rebuilt for the same service comes back to the same
   * entry. This is the explicit pause, and it is deliberately not the same
   * thing as `pause when hidden`, which belongs to the service lifecycle and
   * is still implemented in the guest by the shell.
   */
  private explicitPause = new Set<string>();
  /**
   * Services that are hidden and set to pause while hidden.
   *
   * This is the shell's policy, kept apart from the user's own pause: a service
   * coming back to the front lifts this and nothing else, and the user's pause
   * survives it. Neither one is a mute; both are a real stop of the element.
   */
  private autoPause = new Set<string>();
  /** Which partition each tracked guest belongs to, for cleanup on destroy. */
  private partitionOf = new Map<number, string>();
  /** What each guest last reported about the lock in its document. */
  private lockState = new Map<number, boolean>();

  attachWindow(win: BrowserWindow): void {
    this.win = win;
    win.on('closed', () => {
      if (this.win === win) this.win = null;
      for (const timer of this.timers.values()) clearInterval(timer);
      this.timers.clear();
      this.states.clear();
      this.explicitPause.clear();
      this.autoPause.clear();
      this.partitionOf.clear();
      this.lockState.clear();
    });
  }

  /** Called once for each attached guest; browser-only partitions are ignored. */
  track(contents: WebContents): void {
    let partition = '';
    try {
      if (contents.getType() !== 'webview') return;
      partition = serviceSessions.partitionFor(contents) ?? '';
    } catch {
      return;
    }
    if (!partition) return;
    this.partitionOf.set(contents.id, partition);

    const refresh = () => void this.refresh(contents);
    contents.on('media-started-playing', refresh);
    contents.on('media-paused', refresh);
    contents.on('dom-ready', () => {
      setTimeout(refresh, 900);
      // A navigation rebuilds the page, so the guard has to be installed again.
      void this.applyGuard(contents);
      // And a service the user paused stays paused across that rebuild.
      void this.syncPauseLock(contents);
    });
    contents.on('did-navigate', () => {
      // A new page is a new track (or silence); the old metadata must not
      // linger in the dock while the page loads.
      this.forget(contents.id);
      setTimeout(refresh, 1400);
      // The new document has no guard yet, and a page that autoplays would be
      // heard before the later read: write the lock as soon as it exists.
      void this.syncPauseLock(contents);
      setTimeout(() => {
        if (!contents.isDestroyed()) void this.syncPauseLock(contents);
      }, 1200);
    });
    // An embedded player loads in its own frame, and the top document's guard
    // cannot see it. A frame that arrives later gets the same lock and the same
    // volume and repeat guard as the rest of the page.
    contents.on('did-frame-finish-load', () => {
      setTimeout(() => {
        if (contents.isDestroyed()) return;
        void this.applyGuard(contents);
        if (this.holdsPause(contents)) void this.syncPauseLock(contents);
      }, 300);
    });
    contents.on('destroyed', () => {
      const partition = this.partitionOf.get(contents.id);
      this.partitionOf.delete(contents.id);
      this.lockState.delete(contents.id);
      this.forget(contents.id);
      // The user's pause belongs to the service, not to this document: a guest
      // is rebuilt by a reload, a crash or a parked frame, and each new guest
      // gets the lock back from `track`. Only the dock's Play clears it.
      // Pause-while-hidden is a fact about a view that is not in front, so a
      // closed view drops it here and re-reports when it is shown again.
      if (partition) this.autoPause.delete(partition);
    });
    // A guest tracked after the user already paused its service gets the lock
    // without waiting for the page to finish loading.
    void this.syncPauseLock(contents);
  }

  list(): ServiceMediaState[] {
    return [...this.states.values()].sort(
      (a, b) => Number(b.playing) - Number(a.playing) || b.updatedAt - a.updatedAt,
    );
  }

  async control(rawId: unknown, rawAction: unknown): Promise<boolean> {
    const id = typeof rawId === 'number' ? rawId : Number(rawId);
    if (!Number.isInteger(id) || id <= 0 || !isMediaAction(rawAction)) return false;
    let contents: WebContents | undefined;
    try {
      contents = webContents.fromId(id);
    } catch {
      return false;
    }
    if (!contents || contents.isDestroyed()) return false;
    let partition = '';
    try {
      partition = serviceSessions.partitionFor(contents) ?? '';
    } catch {
      return false;
    }
    if (!partition) return false;
    const action = rawAction as MediaAction;
    // The intent is recorded before the page is touched: an element that starts
    // on its own while the script runs must not outlive the command.
    if (action === 'pause') this.explicitPause.add(partition);
    else if (action === 'play') this.explicitPause.delete(partition);
    try {
      const ok = await this.run(contents, controlScript(contents.getURL(), action));
      // A pause the script could not deliver still leaves the lock behind.
      if (!ok && action === 'pause') void this.syncPauseLock(contents);
      // The site updates its own UI asynchronously, and a stream that has to
      // buffer takes longer than one sample. Read the page again until it says
      // what the command asked for, so the dock cannot keep offering the
      // direction the user already pressed. Three bounded samples, not a poll.
      if (action === 'play' || action === 'pause') this.settle(contents, action === 'play');
      else this.afterCommand(contents);
      return ok;
    } catch {
      if (action === 'pause') void this.syncPauseLock(contents);
      return false;
    }
  }

  /**
   * A hidden service that is set to pause while hidden stops until it is shown
   * again. Reported by the shell per partition, because visibility is a fact
   * about the view, not about a guest that may not exist yet.
   */
  setHidden(rawPartition: unknown, hidden: unknown): boolean {
    const partition = typeof rawPartition === 'string' ? rawPartition : '';
    if (!partition) return false;
    const on = hidden === true;
    if (on) this.autoPause.add(partition);
    else this.autoPause.delete(partition);
    for (const [id, owner] of this.partitionOf) {
      if (owner !== partition) continue;
      try {
        const contents = webContents.fromId(id);
        if (contents && !contents.isDestroyed()) void this.syncPauseLock(contents);
      } catch {
        /* a guest that vanished needs nothing */
      }
    }
    return on;
  }

  /** Dock volume, applied to every service page that is playing something. */
  setPageVolume(raw: unknown): number {
    this.pageVolume = clampPageVolume(raw);
    this.pageTouched = true;
    this.applyGuardToAll();
    return this.pageVolume;
  }

  /** Loop the clip a service page is playing, for every service page. */
  setPageRepeat(raw: unknown): boolean {
    this.pageRepeat = raw === true;
    this.pageTouched = true;
    this.applyGuardToAll();
    return this.pageRepeat;
  }

  refreshAll(): void {
    for (const id of this.states.keys()) {
      try {
        const contents = webContents.fromId(id);
        if (contents && !contents.isDestroyed()) void this.refresh(contents);
      } catch {
        /* a guest that vanished needs nothing */
      }
    }
  }

  /** The two reasons this guest is held quiet, kept apart on purpose. */
  private holdFor(contents: WebContents): { explicit: boolean; auto: boolean } {
    const partition = this.partitionOf.get(contents.id);
    return {
      explicit: Boolean(partition && this.explicitPause.has(partition)),
      auto: Boolean(partition && this.autoPause.has(partition)),
    };
  }

  private holdsPause(contents: WebContents): boolean {
    const hold = this.holdFor(contents);
    return hold.explicit || hold.auto;
  }

  /** One sample after a track change, so the dock follows the new metadata. */
  private afterCommand(contents: WebContents): void {
    setTimeout(() => {
      if (!contents.isDestroyed()) void this.refresh(contents);
    }, 450);
  }

  /**
   * Reads the page again until it agrees with a transport command.
   *
   * Bounded on purpose: a page that never plays costs three reads and then the
   * dock keeps saying what the page really does, instead of a timer that runs
   * for as long as the app is open.
   */
  private settle(contents: WebContents, expected: boolean): void {
    for (const delay of [450, 1200, 2600]) {
      setTimeout(() => {
        if (contents.isDestroyed()) return;
        if (this.states.get(contents.id)?.playing === expected) return;
        void this.refresh(contents);
      }, delay);
    }
  }

  private async refresh(contents: WebContents): Promise<void> {
    if (contents.isDestroyed()) return;
    const id = contents.id;
    if (this.pending.has(id)) return;
    let partition = '';
    try {
      partition = serviceSessions.partitionFor(contents) ?? '';
    } catch {
      return;
    }
    if (!partition) return;
    this.pending.add(id);
    try {
      const sample = await this.sampleAll(contents);
      if (contents.isDestroyed()) return;
      if (!sample) return;
      const state: ServiceMediaState = {
        id,
        partition,
        url: contents.getURL(),
        title: sample.title,
        artist: sample.artist,
        artwork: sample.artwork,
        playing: sample.playing,
        position: sample.position,
        duration: sample.duration,
        updatedAt: Date.now(),
      };
      this.states.set(id, state);
      this.broadcast({ removed: false, ...state });
      this.lockState.set(id, sample.locked);
      // A page that is playing again without the lock in place was resumed on
      // purpose, so the intent goes; one that lost the lock while paused gets
      // it written back rather than being trusted to stay quiet.
      const intent = this.explicitPause.has(partition);
      const keep = nextPauseIntent(intent, sample);
      if (intent && !keep) this.explicitPause.delete(partition);
      else if (needsPauseLock(keep, sample)) void this.syncPauseLock(contents);
      if (sample.playing) this.ensureTimer(contents);
      else this.clearTimer(id);
    } catch {
      /* the guest may be between navigations */
    } finally {
      this.pending.delete(id);
    }
  }

  /**
   * The page's own report, from its document and every frame under it.
   *
   * A module that embeds its player owns no media in the top document, so a
   * top-only read would show the dock nothing to control at all. Each frame is
   * read with the same script and the answers are merged; a frame that is
   * between documents simply does not answer.
   */
  private async sampleAll(contents: WebContents): Promise<MediaSample | null> {
    const script = sampleScript();
    const reads: Array<Promise<unknown>> = [
      contents.executeJavaScript(script, true).catch(() => null),
      ...this.otherFrames(contents).map(frame =>
        frame.executeJavaScript(script, true).catch(() => null),
      ),
    ];
    const raws = await Promise.all(reads);
    const samples = raws
      .map(raw => parseMediaSample(raw))
      .filter((sample): sample is MediaSample => sample !== null);
    return mergeMediaSamples(samples);
  }

  /**
   * Runs one script in the guest's document and in every frame it holds.
   *
   * A page that embeds its player in a frame (a blog with a video, a service
   * with a separate player pane) owns no media in the top document, so the lock,
   * the transport and the volume and repeat guard have to be written into each
   * frame. The main frame's answer is the one that counts; a frame that is
   * mid-navigation is skipped.
   */
  private async run(contents: WebContents, script: string): Promise<boolean> {
    let answered = false;
    try {
      answered = (await contents.executeJavaScript(script, true)) === true;
    } catch {
      return false;
    }
    // The frame's own document is the answer; a frame that is still loading,
    // or one an embedded player is about to replace, must not hold the dock.
    for (const frame of this.otherFrames(contents)) {
      void frame.executeJavaScript(script, true).catch(() => undefined);
    }
    return answered;
  }

  /** Every frame below the guest's own document, for pages that embed a player. */
  private otherFrames(contents: WebContents): WebFrameMain[] {
    try {
      const mainFrame = contents.mainFrame;
      return [...mainFrame.framesInSubtree].filter(
        frame => frame !== mainFrame && !frame.detached,
      );
    } catch {
      return [];
    }
  }

  /**
   * Writes the explicit pause into the page, or releases it.
   *
   * Only a paused service, or a page that still reports the lock, is touched:
   * an unpaused page gets no listener installed into it at all.
   */
  private async syncPauseLock(contents: WebContents): Promise<void> {
    if (contents.isDestroyed()) return;
    const hold = this.holdFor(contents);
    if (!this.partitionOf.has(contents.id)) return;
    if (!hold.explicit && !hold.auto && this.lockState.get(contents.id) !== true) return;
    try {
      const value = await this.run(contents, pauseLockScript(hold.explicit, hold.auto));
      this.lockState.set(contents.id, value === true);
    } catch {
      /* the guest may be between navigations */
    }
  }

  private applyGuardToAll(): void {
    for (const contents of webContents.getAllWebContents()) {
      if (contents.isDestroyed() || contents.getType() !== 'webview') continue;
      if (!serviceSessions.partitionFor(contents)) continue;
      void this.applyGuard(contents);
    }
  }

  private async applyGuard(contents: WebContents): Promise<void> {
    // Nothing is injected until the user changes something, so a page keeps
    // its own volume and its own looping until Kryvex is asked to interfere.
    if (!this.pageTouched || contents.isDestroyed()) return;
    // A player inside a frame is a document of its own, so the guard has to be
    // written into each one, exactly like the pause lock. A guest between
    // navigations gets it on its next dom-ready or frame load.
    await this.run(contents, dockGuardScript(this.pageVolume, this.pageRepeat));
  }

  private ensureTimer(contents: WebContents): void {
    if (this.timers.has(contents.id)) return;
    const timer = setInterval(() => {
      if (contents.isDestroyed()) {
        this.clearTimer(contents.id);
        return;
      }
      void this.refresh(contents);
    }, SAMPLE_MS);
    this.timers.set(contents.id, timer);
  }

  private clearTimer(id: number): void {
    const timer = this.timers.get(id);
    if (!timer) return;
    clearInterval(timer);
    this.timers.delete(id);
  }

  private forget(id: number): void {
    this.clearTimer(id);
    this.lockState.delete(id);
    const state = this.states.get(id);
    if (!this.states.delete(id)) return;
    this.broadcast({ removed: true, id, partition: state?.partition ?? '' });
  }

  private broadcast(event: ServiceMediaEvent): void {
    if (!this.win || this.win.isDestroyed()) return;
    try {
      this.win.webContents.send('kryvex:media:changed', event);
    } catch {
      /* the shell may be closing */
    }
  }
}

export const media = new MediaTracker();
