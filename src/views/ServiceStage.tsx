import { useEffect, useRef, useState } from 'react';
import type { CustomTheme, Service, WorkspaceSettings } from '../types';
import { buildServiceCss, appearanceTargetFor } from '../lib/service-appearance';
import { getTheme } from '../lib/themes';
import { floatWindowStyle, type ResizeDirection } from '../lib/floating';
import {
  canvasWindowStyle,
  minimizedWindows,
  type ServiceWindow,
  type WindowMap,
} from '../lib/workspace';
import { CATEGORIES, partitionFor } from '../lib/services';
import { useT } from '../lib/i18n';
import { hostOf } from '../lib/url';
import { openExternalUrl } from '../lib/external';
import { isGoogleHost, isGoogleSignInBlock } from '../lib/signin';
import {
  isValidOneTimeCode,
  matchOneTimeCodeProfile,
  normalizeOneTimeCode,
  oneTimeCodeFocusScript,
  oneTimeCodeProfileById,
  oneTimeCodeProbeScript,
  oneTimeCodeSubmitScript,
  parseOneTimeCodePrompt,
  sameOneTimeCodePrompt,
  type OneTimeCodePrompt,
} from '../lib/one-time-code';
import { Icon, ServiceIcon, ThemeMark, type ThemeMarkKind } from '../components/ui';
import { ServiceQuickMenu } from '../components/ServiceQuickMenu';
import { Webview, type WebviewElement, type WebviewStatus } from '../components/Webview';

/**
 * What a service page tried to notify about, as the guest reported it. The
 * shell adds the module it came from, which the page cannot know.
 */
export interface StageActivityEntry {
  title: string;
  body: string;
  tag: string;
  at: number;
}

export interface StageCanvas {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface StageProps {
  services: Service[];
  openIds: string[];
  activeId: string | null;
  reloadTokens: Record<string, number>;
  /** Changes when engine preferences change, so guests are rebuilt. */
  engineRevision: number;
  isElectron: boolean;
  unread: Record<string, number>;
  notifications: boolean;
  mark?: ThemeMarkKind;
  /** The Workspace surface in viewport pixels, or null outside that view. */
  canvas: StageCanvas | null;
  /** Every window the shell holds, in both of its places. */
  windows: WindowMap;
  /** How a window arrives and leaves: chosen on the Workspace itself. */
  motion: WorkspaceSettings;
  /** The shell's theme, so a module can follow it or borrow one of its tools. */
  themeId: string;
  customTheme?: CustomTheme;
  onBack: () => void;
  onEdit: (service: Service) => void;
  onDelete: (service: Service) => void;
  onClearSession: (service: Service) => void;
  onTitle: (service: Service, title: string) => void;
  onUpdateService: (service: Service, patch: Partial<Service>) => void;
  onToast: (message: string, tone?: 'info' | 'success' | 'warning' | 'danger') => void;
  /** What a module tried to notify about, reported from its page. */
  onActivity?: (service: Service, entry: StageActivityEntry) => void;
  /** Detach the open module into a window over the whole app. */
  onFloat: (id: string) => void;
  /** Return a windowed module to the focused view. */
  onDock: (id: string) => void;
  onWindowMove: (id: string, dx: number, dy: number) => void;
  onWindowResize: (id: string, direction: ResizeDirection, dx: number, dy: number) => void;
  onWindowRaise: (id: string) => void;
  onWindowClose: (id: string) => void;
  onWindowMinimize: (id: string) => void;
  onWindowMaximize: (id: string) => void;
  /** Send to Vexium for a module page: its selection, or the whole page. */
  onSendToVexium?: (source: import('../lib/vexium-transfer').VexiumSourceInput) => void;
  /** A link another page handed to one of the modules, by module id. */
  linkTarget?: { serviceId: string; url: string; token: number } | null;
  /** Installed services a page or a link can be sent to. */
  sendTargets?: { id: string; name: string }[];
  onSendTo?: (serviceId: string, url: string) => void;
}

/**
 * Whether a guest has finished the load it started with.
 *
 * A webview reports `dom-ready` for the blank document it is born with, which is
 * not the page: a navigation sent then aborts the address it is already loading.
 * Only once a real address is in and the guest is idle is it safe to hand over.
 */
function guestSettled(element: WebviewElement): boolean {
  try {
    const url = element.getURL();
    if (!url || url.startsWith('about:')) return false;
    const loading = (element as WebviewElement & { isLoading?: () => boolean }).isLoading;
    return typeof loading === 'function' ? !loading.call(element) : true;
  } catch {
    return false;
  }
}

/**
 * Keeps every opened service mounted for the whole app session.
 *
 * A webview that is unmounted reloads from scratch next time it is shown: a
 * chat client reconnects its gateway, re-runs bootstrap and, in Discord's
 * case, can decide the stored token is stale. Keeping the guest alive keeps
 * the connection, the scroll position, an in-progress call and the session
 * itself intact while the user works somewhere else in Kryvex. Inactive frames
 * are hidden, never destroyed; only closing the app or clearing a session
 * ends them.
 */
export function ServiceStage({
  services,
  openIds,
  activeId,
  reloadTokens,
  engineRevision,
  isElectron,
  unread,
  notifications,
  mark = 'kx',
  canvas,
  windows,
  motion,
  themeId,
  customTheme,
  onBack,
  onEdit,
  onDelete,
  onClearSession,
  onTitle,
  onUpdateService,
  onToast,
  onActivity,
  onFloat,
  onDock,
  onWindowMove,
  onWindowResize,
  onWindowRaise,
  onWindowClose,
  onWindowMinimize,
  onWindowMaximize,
  onSendToVexium,
  linkTarget,
  sendTargets,
  onSendTo,
}: StageProps) {
  const t = useT();
  // Resolved once: every frame builds its sheet from the same palette.
  const appearanceTheme = getTheme(themeId, customTheme);
  const active = services.find(service => service.id === activeId) ?? null;
  const open = openIds
    .map(id => services.find(service => service.id === id))
    .filter((service): service is Service => Boolean(service));

  /**
   * Which windows belong on screen right now.
   *
   * The focused module always fills the stage: if the same service is also held
   * as a window, the window record is kept and simply not drawn, so returning to
   * the Workspace puts it back where it was without a reload. A canvas window is
   * only drawn while the canvas is measured, which is what keeps it from
   * appearing as a viewport float after a route change.
   */
  const windowed = open.flatMap(service => {
    const entry = windows[service.id];
    if (!entry || service.id === activeId) return [];
    if (entry.kind === 'canvas' && !canvas) return [];
    return [{ service, entry }];
  });
  const floatingCount = windowed.filter(item => item.entry.kind === 'detached').length;
  // A minimized window keeps its guest alive but stops being painted, so the
  // tray is the only way back to it. Both kinds get one: the canvas holds its
  // own, and the stage holds the modules floated over it.
  const minimized = minimizedWindows(windows, canvas ? 'canvas' : 'detached')
    .map(id => services.find(service => service.id === id))
    .filter((service): service is Service => Boolean(service));

  if (open.length === 0) return null;

  return (
    <section
      className={`service-stage ${
        canvas
          ? 'is-canvas'
          : `${active ? 'has-active' : 'is-idle'} ${floatingCount > 0 ? 'has-float' : ''}`
      }`}
      // The Workspace board is pinned to the measured surface and sits in its own
      // band below every Kryvex dialog, so no window can cover the chrome that
      // owns it. Outside the Workspace the stage keeps its old viewport rules.
      style={
        canvas
          ? {
              left: canvas.left,
              top: canvas.top,
              width: canvas.width,
              height: canvas.height,
              zIndex: 25,
            }
          : undefined
      }
      aria-hidden={canvas ? undefined : !active && floatingCount === 0}
    >
      {open.map(service => {
        const entry = service.id === activeId ? undefined : windows[service.id];
        const box =
          entry && (entry.kind !== 'canvas' || canvas !== null) ? entry : null;
        return (
          <ServiceFrame
        onActivity={onActivity}
            key={`${service.id}-${reloadTokens[service.id] ?? 0}-${engineRevision}`}
            service={service}
            active={service.id === activeId}
            box={box}
            isElectron={isElectron}
            unread={unread[service.id] ?? 0}
            notifications={notifications}
            mark={mark}
            motion={motion}
            appearanceCss={buildServiceCss(service.appearance, {
              target: appearanceTargetFor(service.url),
              theme: appearanceTheme,
              customTheme,
            })}
            onBack={onBack}
            onEdit={onEdit}
            onDelete={onDelete}
            onClearSession={onClearSession}
            onTitle={title => onTitle(service, title)}
            onUpdateService={patch => onUpdateService(service, patch)}
            onToast={onToast}
            onSendToVexium={onSendToVexium}
            onFloat={() => onFloat(service.id)}
            onDock={() => onDock(service.id)}
            onWindowMove={(dx, dy) => onWindowMove(service.id, dx, dy)}
            onWindowResize={(direction, dx, dy) =>
              onWindowResize(service.id, direction, dx, dy)
            }
            onWindowRaise={() => onWindowRaise(service.id)}
            onWindowClose={() => onWindowClose(service.id)}
            onWindowMinimize={() => onWindowMinimize(service.id)}
            onWindowMaximize={() => onWindowMaximize(service.id)}
            link={linkTarget && linkTarget.serviceId === service.id ? linkTarget : undefined}
            sendTargets={sendTargets}
            onSendTo={onSendTo}
          />
        );
      })}

      {minimized.length > 0 ? (
        <div className="workspace-tray" role="group" aria-label={t('Minimized windows')}>
          {minimized.map(service => (
            <button
              key={service.id}
              className="workspace-tray-item"
              onClick={() => onWindowMinimize(service.id)}
              title={service.name}
              aria-label={t('Restore {name}', { name: service.name })}
            >
              <ServiceIcon service={service} size={16} />
              <span>{service.name}</span>
            </button>
          ))}
        </div>
      ) : null}
    </section>
  );
}

function ServiceFrame({
  service,
  active,
  box,
  isElectron,
  unread,
  notifications,
  mark = 'kx',
  motion,
  appearanceCss,
  onBack,
  onEdit,
  onDelete,
  onClearSession,
  onTitle,
  onUpdateService,
  onToast,
  onSendToVexium,
  onFloat,
  onDock,
  onWindowMove,
  onWindowResize,
  onWindowRaise,
  onWindowClose,
  onWindowMinimize,
  onWindowMaximize,
  onActivity,
  link,
  sendTargets,
  onSendTo,
}: {
  service: Service;
  motion: WorkspaceSettings;
  /** The stylesheet this module's page takes, or an empty string. */
  appearanceCss: string;
  active: boolean;
  /** The window record for this module, or null when it fills the stage. */
  box: ServiceWindow | null;
  isElectron: boolean;
  unread: number;
  notifications: boolean;
  mark?: ThemeMarkKind;
  onBack: () => void;
  onEdit: (service: Service) => void;
  onDelete: (service: Service) => void;
  onClearSession: (service: Service) => void;
  onTitle: (title: string) => void;
  onUpdateService: (patch: Partial<Service>) => void;
  onToast: (message: string, tone?: 'info' | 'success' | 'warning' | 'danger') => void;
  onSendToVexium?: (source: import('../lib/vexium-transfer').VexiumSourceInput) => void;
  onActivity?: (service: Service, entry: StageActivityEntry) => void;
  onFloat: () => void;
  onDock: () => void;
  onWindowMove: (dx: number, dy: number) => void;
  onWindowResize: (direction: ResizeDirection, dx: number, dy: number) => void;
  onWindowRaise: () => void;
  onWindowClose: () => void;
  onWindowMinimize: () => void;
  onWindowMaximize: () => void;
  /** A link handed over by another page, to load once this frame is settled. */
  link?: { url: string; token: number };
  sendTargets?: { id: string; name: string }[];
  onSendTo?: (serviceId: string, url: string) => void;
}) {
  const t = useT();
  const controller = useRef<WebviewElement | null>(null);
  // A canvas window is never "active": the active route is the Workspace, not a
  // service. Visibility, not activation, drives loading, probing and pausing.
  const isWindow = box?.kind === 'canvas';
  const isDetached = box?.kind === 'detached';
  const minimized = Boolean(box?.minimized);
  const visible = active || (box !== null && !minimized);
  const [status, setStatus] = useState<WebviewStatus>({
    loading: true,
    canGoBack: false,
    canGoForward: false,
    error: null,
  });
  const [reloadKey, setReloadKey] = useState(0);
  /**
   * Google refuses its own sign-in page inside any app-controlled browser, and
   * says so on a page that looks like an ordinary error. Detecting it here lets
   * Kryvex explain the refusal instead of leaving the user to guess whether the
   * shield or their password is at fault.
   */
  const [googleBlocked, setGoogleBlocked] = useState(false);
  const [currentUrl, setCurrentUrl] = useState(service.url);
  const [codePrompt, setCodePrompt] = useState<OneTimeCodePrompt | null>(null);
  const [code, setCode] = useState('');
  const [codeState, setCodeState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const codeProfile = matchOneTimeCodeProfile(currentUrl);

  useEffect(() => {
    setCurrentUrl(service.url);
  }, [service.url]);

  /**
   * A link handed over by another page.
   *
   * It waits for this frame to finish the load it started with, because a guest
   * navigated mid-load keeps the address it was already going to and drops the
   * hand-over, which is how a module used to arrive on its home page instead of
   * the link. `status` is no guide here: the guest reports ready for its own
   * blank document before the page is anywhere near loaded.
   */
  const [pendingLink, setPendingLink] = useState<{ url: string; token: number } | null>(null);
  useEffect(() => {
    if (link) setPendingLink(link);
  }, [link]);
  useEffect(() => {
    if (!pendingLink || !isElectron) return;
    let alive = true;
    let timer = 0;
    let tries = 0;
    const handOver = () => {
      if (!alive) return;
      const element = controller.current;
      if (!element || !guestSettled(element)) {
        // A parked module has no guest to load into, and a frame still attaching
        // has nothing to give the address to. Both are worth waiting out.
        tries += 1;
        if (tries <= 80) timer = window.setTimeout(handOver, 120);
        return;
      }
      setPendingLink(null);
      try {
        void element.loadURL(pendingLink.url).catch(() => undefined);
      } catch {
        /* the guest can detach between the check and the load */
      }
    };
    handOver();
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [pendingLink, isElectron]);

  // A parked frame is transparent, not display:none, so the browser no longer
  // removes focus for us. Drop it explicitly or keystrokes could keep landing
  // in a service that is no longer in front.
  useEffect(() => {
    if (visible) return;
    try {
      controller.current?.blur();
    } catch {
      /* the guest may not be attached yet */
    }
  }, [visible]);

  useEffect(() => {
    if (!isElectron || status.loading) return;
    const element = controller.current;
    if (!element) return;
    let alive = true;
    let url = '';
    try {
      url = element.getURL();
    } catch {
      return;
    }
    if (!isGoogleHost(url)) {
      setGoogleBlocked(false);
      return;
    }
    try {
      void element
        .executeJavaScript(
          `document.body ? document.body.innerText.slice(0, 8000) : ''`,
        )
        .then(text => {
          if (alive) setGoogleBlocked(isGoogleSignInBlock(String(text)));
        })
        .catch(() => undefined);
    } catch {
      // The guest can detach between the status update and this probe; the
      // next dom-ready status retries it.
    }
    return () => {
      alive = false;
    };
  }, [isElectron, status.loading, status.error]);

  /**
   * The code prompt belongs to the site, not to Kryvex, so watch the guest's
   * fields instead of guessing from the URL. The strip stays hidden until an
   * enabled code field is actually visible, and disappears when the site moves
   * on. Only the active frame is probed; hidden services keep their session but
   * do not run DOM work in the background.
   */
  useEffect(() => {
    if (!isElectron || !codeProfile || !visible || status.loading || status.error) {
      setCodePrompt(null);
      return;
    }
    const element = controller.current;
    if (!element) return;
    const probeScript = oneTimeCodeProbeScript(codeProfile);
    let alive = true;
    let inFlight = false;
    const probe = () => {
      if (inFlight) return;
      inFlight = true;
      let result: Promise<unknown>;
      try {
        result = element.executeJavaScript(probeScript);
      } catch {
        inFlight = false;
        return;
      }
      void result
        .then(value => {
          if (!alive) return;
          const next = parseOneTimeCodePrompt(value);
          setCodePrompt(current => (sameOneTimeCodePrompt(current, next) ? current : next));
        })
        .catch(() => {
          if (alive) setCodePrompt(null);
        })
        .finally(() => {
          inFlight = false;
        });
    };
    probe();
    const timer = window.setInterval(probe, 1800);
    return () => {
      alive = false;
      window.clearInterval(timer);
    };
  }, [isElectron, codeProfile, visible, status.loading, status.error]);

  useEffect(() => {
    setCode('');
    setCodeState('idle');
  }, [codePrompt]);

  async function submitOneTimeCode(event: React.FormEvent) {
    event.preventDefault();
    const prompt = codePrompt;
    if (!prompt || !isValidOneTimeCode(code, prompt)) return;
    const profile = oneTimeCodeProfileById(prompt.profileId);
    const element = controller.current;
    if (!profile || !element) return;
    setCodeState('sending');
    try {
      const result = await element.executeJavaScript(
        oneTimeCodeSubmitScript(profile, prompt, code),
      );
      if (result === 'ok') {
        setCode('');
        setCodeState('sent');
        onToast(t('Code sent to {service}.', { service: service.name }), 'info');
      } else {
        setCodeState('error');
      }
    } catch {
      setCodeState('error');
    }
  }

  async function focusOneTimeCode() {
    const element = controller.current;
    if (!element || !codePrompt) return;
    const profile = oneTimeCodeProfileById(codePrompt.profileId);
    if (!profile) return;
    try {
      await element.executeJavaScript(oneTimeCodeFocusScript(profile));
    } catch {
      /* the page may have moved on between the probe and the click */
    }
  }

  const category = t(CATEGORIES.find(item => item.id === service.category)?.label ?? 'Other');
  const badge = unread > 99 ? '99+' : String(unread);
  const notificationsOn = notifications && service.notifications !== false;
  const pauseWhenInactive = service.persistence === 'pause';

  /*
   * The media owner is told whether this module is parked. Pausing is then one
   * decision in one place: a pause the user asked for and a park while hidden
   * are different reasons, both are a real stop of the element, and neither one
   * mutes the page.
   */
  useEffect(() => {
    if (!isElectron) return;
    const bridge = window.kryvex;
    if (!bridge) return;
    const partition = partitionFor(service.id);
    void bridge.serviceHidden(partition, !visible && pauseWhenInactive).catch(() => false);
  }, [isElectron, pauseWhenInactive, service.id, visible]);

  /*
   * Window motion. A frame stays mounted for the whole session, so the animation
   * is driven by its own state rather than by remounting the guest: an entering
   * frame plays the open keyframes for exactly as long as they last, and a
   * closing one is held for the same time before the shell drops the record.
   * `none` — or a reduced-motion preference, handled in CSS — is instant.
   */
  const motionMs =
    motion.motion === 'none'
      ? 0
      : Math.round((motion.motion === 'bouncy' ? 260 : 170) / Math.max(0.5, motion.motionSpeed));
  const [entering, setEntering] = useState(false);
  const [closing, setClosing] = useState(false);
  const wasWindow = useRef(false);
  const closeTimer = useRef<number | null>(null);
  // A boolean, not the window record: raising or moving a window rewrites its
  // record, and keying the effect on that identity would cancel the running
  // timer and leave the frame marked as opening forever.
  const windowed = Boolean(box) && !minimized;

  useEffect(() => {
    const was = wasWindow.current;
    wasWindow.current = windowed;
    if (!windowed) {
      setEntering(false);
      return;
    }
    if (was || motionMs === 0) return;
    setEntering(true);
    const timer = window.setTimeout(() => setEntering(false), motionMs);
    return () => window.clearTimeout(timer);
  }, [windowed, motionMs]);

  // A frame can be unmounted (a cleared session, a reload) mid-animation.
  useEffect(
    () => () => {
      if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    },
    [],
  );

  /** Close, letting the exit animation finish first when one is enabled. */
  function requestClose() {
    if (closing) return;
    if (motionMs === 0) {
      onWindowClose();
      return;
    }
    setClosing(true);
    closeTimer.current = window.setTimeout(() => {
      closeTimer.current = null;
      setClosing(false);
      onWindowClose();
    }, motionMs);
  }

  /**
   * A drag starts on a title bar but usually travels across a guest, and a guest
   * does not forward pointer events to the page around it. Capturing the pointer
   * on the element that started the gesture is what keeps the shell receiving
   * moves for the whole drag, so a window can be dragged over another service
   * without the gesture freezing halfway.
   */
  function beginDrag(event: React.PointerEvent<HTMLElement>) {
    if (!box || minimized) return;
    const target = event.target as HTMLElement | null;
    // Title-bar buttons keep their own clicks; only the bar itself drags.
    if (target?.closest('button, a, input, select, textarea, [role="menu"]')) return;
    event.preventDefault();
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      /* capture is an optimisation; the window listeners follow anyway */
    }
    let lastX = event.clientX;
    let lastY = event.clientY;
    const move = (next: PointerEvent) => {
      onWindowMove(next.clientX - lastX, next.clientY - lastY);
      lastX = next.clientX;
      lastY = next.clientY;
    };
    const stop = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', stop);
      window.removeEventListener('pointercancel', stop);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);
  }

  function beginResize(event: React.PointerEvent<HTMLElement>, direction: ResizeDirection) {
    if (!box || minimized) return;
    event.preventDefault();
    event.stopPropagation();
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      /* capture is an optimisation; the window listeners follow anyway */
    }
    let lastX = event.clientX;
    let lastY = event.clientY;
    const move = (next: PointerEvent) => {
      onWindowResize(direction, next.clientX - lastX, next.clientY - lastY);
      lastX = next.clientX;
      lastY = next.clientY;
    };
    const stop = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', stop);
      window.removeEventListener('pointercancel', stop);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);
  }

  return (
    <div
      className={`service-frame ${active ? 'is-active' : ''} ${
        !visible && pauseWhenInactive ? 'is-parked' : ''
      } ${isDetached ? 'is-floating' : ''} ${isWindow ? 'is-window' : ''} ${
        minimized ? 'is-minimized' : ''
      } ${entering ? 'is-opening' : ''} ${closing ? 'is-closing' : ''}`}
      style={
        box
          ? ({
              ...(isWindow
                ? canvasWindowStyle(box.rect, box.z)
                : floatWindowStyle(box.rect, box.z)),
              '--window-motion': `${motionMs}ms`,
            } as React.CSSProperties)
          : undefined
      }
      data-motion={box ? motion.motion : undefined}
      data-service={service.id}
      aria-hidden={!visible}
      inert={!visible}
      onPointerDown={() => {
        if (box && !minimized) onWindowRaise();
      }}
    >
      <header
        className="service-toolbar"
        // A window drags from its title bar, the way a browser window does. The
        // handler ignores anything interactive inside it.
        onPointerDown={isWindow ? beginDrag : undefined}
      >
        {isDetached ? (
          <span
            className="service-float-grip"
            role="separator"
            aria-label={t('Drag this window')}
            title={t('Drag to move · arrows to nudge')}
            tabIndex={0}
            onPointerDown={beginDrag}
            onKeyDown={event => {
              const step = event.shiftKey ? 32 : 8;
              const moves: Record<string, [number, number]> = {
                ArrowLeft: [-step, 0],
                ArrowRight: [step, 0],
                ArrowUp: [0, -step],
                ArrowDown: [0, step],
              };
              const move = moves[event.key];
              if (!move) return;
              event.preventDefault();
              onWindowMove(move[0], move[1]);
            }}
          >
            <span />
            <span />
            <span />
          </span>
        ) : null}
        {/* The back affordance belongs to the focused and detached frames only. */}
        {!isWindow ? (
          <button
            className="icon-btn"
            onClick={isDetached ? onDock : onBack}
            aria-label={t('Back to services')}
            title={t('Back')}
          >
            <Icon name="back" size={16} />
          </button>
        ) : null}

        <ServiceIcon service={service} size={30} />

        <div className="service-id">
          <div className="service-title-line">
            <h1>{service.name}</h1>
            <span className="tag mono">{category}</span>
            {service.pinned ? <span className="tag mono accent">{t('PINNED')}</span> : null}
            {service.muted ? (
              <span className="tag mono" title={t('This service is muted.')}>
                {t('MUTED')}
              </span>
            ) : null}
            {pauseWhenInactive ? (
              <span className="tag mono" title={t('Audio and video pause while this view is hidden.')}>
                {t('PAUSE WHEN HIDDEN')}
              </span>
            ) : null}
            {unread > 0 ? (
              <span className="tag mono service-unread" aria-label={t('{count} unread', { count: unread })}>
                {badge}
              </span>
            ) : null}
          </div>
          <span className="mono service-url">{hostOf(service.url)}</span>
        </div>

        <div className="service-actions">
          <span
            className={`mono service-live ${notificationsOn ? 'is-on' : ''}`}
            title={
              notificationsOn
                ? t('Desktop notifications are on for this service.')
                : service.notifications === false
                  ? t('Notifications are hidden for this service.')
                  : t('Desktop notifications are off in Settings.')
            }
          >
            <span className="status-dot" />
            {notificationsOn ? t('LIVE') : t('QUIET')}
          </span>
          <ServiceQuickMenu
            service={service}
            variant="toolbar"
            notificationsGloballyOn={notifications}
            onChange={onUpdateService}
            // A window keeps the standard three controls in the corner, so the
            // service's own plumbing is reached from this panel instead.
            manage={
              box
                ? {
                    onOpenExternal: () => {
                      openExternalUrl(service.url);
                      onToast(t('Opened in your default browser.'), 'info');
                    },
                    onDock,
                    onClearSession: () => onClearSession(service),
                    onEdit: () => onEdit(service),
                    onRemove: () => onDelete(service),
                  }
                : undefined
            }
          />
          <button
            className="icon-btn"
            onClick={() => controller.current?.reload()}
            title={t('Reload')}
            aria-label={t('Reload service')}
          >
            <Icon name="reload" size={16} />
          </button>
          {!box ? (
            <>
              <button
                className="btn secondary small"
                onClick={() => {
                  openExternalUrl(service.url);
                  onToast(t('Opened in your default browser.'), 'info');
                }}
              >
                <Icon name="external" size={14} />
                {t('Open externally')}
              </button>
              <button
                className="icon-btn"
                onClick={onFloat}
                title={t('Float this module over the workspace')}
                aria-label={t('Float this module')}
              >
                <Icon name="layers" size={16} />
              </button>
              <button
                className="icon-btn"
                onClick={() => onClearSession(service)}
                title={t('Clear this session')}
                aria-label={t('Clear this session')}
              >
                <Icon name="lock" size={16} />
              </button>
              <button
                className="icon-btn"
                onClick={() => onEdit(service)}
                title={t('Edit')}
                aria-label={t('Edit service')}
              >
                <Icon name="edit" size={16} />
              </button>
              <button
                className="icon-btn danger"
                onClick={() => onDelete(service)}
                title={t('Remove')}
                aria-label={t('Remove service')}
              >
                <Icon name="trash" size={16} />
              </button>
            </>
          ) : (
            /* The corner of a window, in the order every desktop title bar uses:
               close last and furthest right, next to minimize and maximize. */
            <span className="window-controls">
              <button
                className="icon-btn"
                onClick={onWindowMinimize}
                title={t('Minimize')}
                aria-label={t('Minimize')}
              >
                <span className="window-glyph" aria-hidden="true">
                  −
                </span>
              </button>
              <button
                className="icon-btn"
                onClick={onWindowMaximize}
                title={box.restore ? t('Restore') : t('Maximize')}
                aria-label={box.restore ? t('Restore') : t('Maximize')}
              >
                <span className="window-glyph" aria-hidden="true">
                  {box.restore ? '❐' : '□'}
                </span>
              </button>
              <button
                className="icon-btn danger"
                onClick={requestClose}
                title={t('Close')}
                aria-label={t('Close')}
              >
                <Icon name="close" size={14} />
              </button>
            </span>
          )}
        </div>
      </header>

      {codePrompt ? (
        <div className="one-time-code" role="status">
          <span className="one-time-code-mark" aria-hidden="true">
            <Icon name="lock" size={15} />
          </span>
          <div className="one-time-code-copy">
            <strong>{t(codePrompt.label)}</strong>
            <span>
              {codePrompt.profileId === 'steam'
                ? t('Enter the 5-character code from the Steam app or email.')
                : t(
                    'Enter the {count}-character code from your authenticator app or email.',
                    { count: codePrompt.length },
                  )}
            </span>
          </div>
          <form className="one-time-code-form" onSubmit={submitOneTimeCode}>
            <input
              className="one-time-code-input mono"
              value={code}
              onChange={event => {
                setCode(normalizeOneTimeCode(event.target.value, codePrompt));
                if (codeState !== 'sending') setCodeState('idle');
              }}
              placeholder={t('CODE')}
              aria-label={t('Sign-in code')}
              autoComplete="one-time-code"
              inputMode={codePrompt.numeric ? 'numeric' : 'text'}
              spellCheck={false}
              autoFocus
            />
            <button
              type="submit"
              className="btn primary small"
              disabled={!isValidOneTimeCode(code, codePrompt) || codeState === 'sending'}
            >
              {codeState === 'sending'
                ? t('Sending…')
                : codePrompt.profileId === 'steam'
                  ? t('Submit to Steam')
                  : t('Submit code')}
            </button>
            <button
              type="button"
              className="btn ghost small"
              onClick={() => void focusOneTimeCode()}
            >
              {t('Use page field')}
            </button>
          </form>
          {codeState === 'error' ? (
            <span className="one-time-code-note is-error">
              {t('The code could not be sent. Try again or use the page field.')}
            </span>
          ) : codeState === 'sent' ? (
            <span className="one-time-code-note">
              {t('Code sent to {service}.', { service: service.name })}
            </span>
          ) : null}
        </div>
      ) : null}

      <div className="service-canvas">
        {visible && status.loading && !status.error ? (
          <div className="loading-bar" aria-hidden="true" />
        ) : null}

        {!isElectron ? (
          <div className="webview-fallback">
            <ThemeMark mark={mark} size={128} variant="tile" />
            <h2>{service.name}</h2>
            <p>
              {t(
                'The web build opens each service in its own browser tab. The desktop app embeds it with a persistent session, notifications and sign-in popups.',
              )}
            </p>
            <div className="fallback-meta mono">
              <span>{t('PARTITION {partition}', { partition: partitionFor(service.id) })}</span>
              <span>{service.url}</span>
            </div>
            <a
              className="btn secondary"
              href={service.url}
              target={`kryvex-${service.id}`}
              rel="noreferrer"
            >
              {t('Open in this browser')}
            </a>
          </div>
        ) : (
          <Webview
            key={`${service.id}-${reloadKey}`}
            src={service.url}
            partition={partitionFor(service.id)}
            allowPopups
            muted={service.muted}
            controller={controller}
            onSendToVexium={onSendToVexium}
            onActivity={entry => onActivity?.(service, entry)}
            sendTargets={sendTargets}
            onSendTo={onSendTo}
            onToast={onToast}
            onStatus={setStatus}
            onTitle={onTitle}
            overrideCss={appearanceCss}
            onNavigate={url => {
              setCurrentUrl(url);
              if (active && url !== service.url) {
                onToast(t('Navigated to {host}', { host: hostOf(url) }), 'info');
              }
            }}
          />
        )}

        {googleBlocked ? (
          <div className="signin-blocked" role="status">
            <Icon name="shield" size={17} />
            <div>
              <strong>{t('Google will not sign in inside an embedded browser.')}</strong>
              <p>
                {t(
                  'Google blocks sign-in in app-embedded browsers. Kryvex already reports one consistent Chrome identity, so if this card still appears the refusal is Google\u2019s policy, not a missing setting. A stale Google session makes it worse: clearing it and signing in fresh often gets further.',
                )}
              </p>
            </div>
            <div className="signin-blocked-actions">
              <button
                className="btn primary small"
                onClick={() => {
                  onClearSession(service);
                  setGoogleBlocked(false);
                  setReloadKey(value => value + 1);
                }}
              >
                {t('Reset session & retry')}
              </button>
              <button
                className="btn secondary small"
                onClick={() => openExternalUrl(service.url)}
              >
                <Icon name="external" size={12} /> {t('Open in my browser')}
              </button>
              <button className="btn ghost small" onClick={() => setGoogleBlocked(false)}>
                {t('Dismiss')}
              </button>
            </div>
          </div>
        ) : null}

        {visible && status.error ? (
          <div className="webview-error" role="alert">
            <Icon name="shield" size={22} />
            <h3>{t('This module could not load')}</h3>
            <p>{status.error}</p>
            <div className="error-actions">
              <button
                className="btn primary"
                onClick={() => {
                  setStatus({ ...status, error: null, loading: true });
                  setReloadKey(value => value + 1);
                }}
              >
                {t('Try again')}
              </button>
              <button
                className="btn secondary"
                onClick={() => {
                  openExternalUrl(service.url);
                }}
              >
                {t('Open externally')}
              </button>
            </div>
            <p className="mono error-note">
              {t(
                'Some sites refuse embedding with frame or cookie policies. Kryvex never disables security to force them in.',
              )}
            </p>
          </div>
        ) : null}
      </div>

      {box ? (
        <>
          {/* Eight edges for the pointer; the keyboard keeps the one focusable
              handle below, so a window is resizable without a mouse. */}
          {isWindow
            ? (['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'] as ResizeDirection[]).map(
                direction => (
                  <span
                    key={direction}
                    className={`service-window-edge is-${direction}`}
                    aria-hidden="true"
                    onPointerDown={event => beginResize(event, direction)}
                  />
                ),
              )
            : null}
          <span
            className="service-float-resize"
            role="separator"
            aria-label={t('Resize this window')}
            title={t('Drag to resize')}
            tabIndex={0}
            onPointerDown={event => beginResize(event, 'se')}
            onKeyDown={event => {
              const step = event.shiftKey ? 32 : 8;
              if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
                event.preventDefault();
                onWindowResize(
                  'se',
                  event.key === 'ArrowRight' ? step : 0,
                  event.key === 'ArrowDown' ? step : 0,
                );
              }
              if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
                event.preventDefault();
                onWindowResize(
                  'se',
                  event.key === 'ArrowLeft' ? -step : 0,
                  event.key === 'ArrowUp' ? -step : 0,
                );
              }
            }}
          />
        </>
      ) : null}
    </div>
  );
}
