import {
  MAX_WINDOW_Z,
  MIN_FLOAT_HEIGHT,
  MIN_FLOAT_WIDTH,
  MIN_WINDOW_Z,
  cascadeFloat,
  clampCanvasRect,
  clampFloatRect,
  defaultFloatRect,
  dragFloat,
  resizeEdges,
  resizeFloat,
  type FloatArea,
  type FloatRect,
  type FloatViewport,
  type ResizeDirection,
} from './floating';

/**
 * Service windows.
 *
 * One map holds every window Kryvex has open, in both places a service can be
 * framed:
 *
 * - `canvas`   — a window on the Workspace surface, positioned in canvas pixels
 *                and contained by it;
 * - `detached` — a module floated over the rest of the app, positioned in
 *                viewport pixels and only kept reachable.
 *
 * The transitions live here so the shell never does window arithmetic inline,
 * and so the stacking rule is one function instead of one increment per click.
 * A window is never a copy of a service: the guest stays mounted in the stage,
 * and these records only describe its box.
 */
export type WindowKind = 'canvas' | 'detached';

export interface ServiceWindow {
  kind: WindowKind;
  rect: FloatRect;
  z: number;
  /** Geometry to return to after a maximize, while the window fills the canvas. */
  restore?: FloatRect;
  minimized?: boolean;
}

export type WindowMap = Record<string, ServiceWindow>;

/**
 * The two surfaces a window can be measured against, in CSS pixels.
 *
 * `viewport` is the app's content surface, not the window: its `left` and `top`
 * are the chrome above and beside it. A float is clamped inside it so its own
 * title bar can never end up under the draggable strip Windows owns, where none
 * of its buttons could be clicked.
 */
export interface WindowSpace {
  viewport: FloatArea;
  canvas: FloatViewport | null;
  /** Where the canvas sits in the window, so a cross-surface drag can be translated. */
  canvasBox?: { left: number; top: number } | null;
}

function kindBounds(kind: WindowKind, space: WindowSpace): FloatArea {
  // Before the Workspace has been measured the content surface is a safe
  // stand-in: the canvas effect clamps whatever landed outside once the real
  // box arrives.
  return kind === 'canvas' ? (space.canvas ?? space.viewport) : space.viewport;
}

function clampFor(kind: WindowKind, rect: FloatRect, bounds: FloatArea): FloatRect {
  return kind === 'canvas' ? clampCanvasRect(rect, bounds) : clampFloatRect(rect, bounds);
}

/**
 * Renumbers the whole map into the allowed band, keeping the current order.
 *
 * This is what makes "bring to front" safe: the raised window is put above the
 * others first, then every window is rewritten as 30, 31, 32… so the total can
 * never drift past the modals. The live module set has no cap, but only the
 * windows a user actually placed on the board take a slot in the band, so it
 * stays well inside its range.
 */
function renumber(map: WindowMap): WindowMap {
  const ordered = Object.entries(map).sort((a, b) => a[1].z - b[1].z);
  const next: WindowMap = {};
  ordered.forEach(([id, entry], index) => {
    next[id] = { ...entry, z: Math.min(MIN_WINDOW_Z + index, MAX_WINDOW_Z) };
  });
  return next;
}

function topZ(map: WindowMap): number {
  return Object.values(map).reduce((top, entry) => Math.max(top, entry.z), MIN_WINDOW_Z - 1);
}

/** A default canvas window: most of the surface, cascaded so it never hides the last one. */
function canvasRect(bounds: FloatViewport, index: number, at?: { x: number; y: number }): FloatRect {
  const availableWidth = Math.max(MIN_FLOAT_WIDTH, Math.round(bounds.width));
  const availableHeight = Math.max(MIN_FLOAT_HEIGHT, Math.round(bounds.height));
  const width = Math.min(Math.round(availableWidth * 0.62), availableWidth);
  const height = Math.min(Math.round(availableHeight * 0.68), availableHeight);
  const x = at ? at.x : Math.round((availableWidth - width) / 2);
  const y = at ? at.y : Math.round((availableHeight - height) / 2);
  const step = index * 26;
  return clampCanvasRect(
    { x: x + (at ? 0 : step), y: y + (at ? 0 : step), width, height },
    { width: availableWidth, height: availableHeight },
  );
}

export function openWindow(
  map: WindowMap,
  id: string,
  kind: WindowKind,
  space: WindowSpace,
  at?: { x: number; y: number },
): WindowMap {
  if (map[id]) return map;
  const bounds = kindBounds(kind, space);
  const index = Object.values(map).filter(entry => entry.kind === kind).length;
  const rect =
    kind === 'canvas' ? canvasRect(bounds, index, at) : cascadeFloat(defaultFloatRect(bounds), index, bounds);
  return renumber({ ...map, [id]: { kind, rect, z: topZ(map) + 1 } });
}

/**
 * Puts a module on the Workspace surface at a point, framed or not.
 *
 * `openWindow` is a no-op for a module that already has a record, which is right
 * for opening a service and wrong for a drop: dragging something that is
 * currently floating over the app, or parked in the tray, onto the canvas has to
 * move it there and bring it to the front. Dropping a minimized window also
 * restores it, because the drop is the request to see it.
 */
export function placeOnCanvas(
  map: WindowMap,
  id: string,
  space: WindowSpace,
  at?: { x: number; y: number },
): WindowMap {
  if (!map[id]) return openWindow(map, id, 'canvas', space, at);
  const bounds = kindBounds('canvas', space);
  const index = Object.values(map).filter(entry => entry.kind === 'canvas').length;
  return renumber({
    ...map,
    [id]: { kind: 'canvas', rect: canvasRect(bounds, index, at), z: topZ(map) + 1 },
  });
}

/**
 * Turns whatever box a module already has into a float over the app.
 *
 * The two kinds are measured against different surfaces, so a canvas window's
 * rectangle cannot be reused as a viewport one: the record is rebuilt at the
 * cascade position for the new surface. Without this, asking a module that is
 * already open on the Workspace to float does nothing at all, because the
 * record it looks for already exists.
 */
export function floatWindow(map: WindowMap, id: string, space: WindowSpace): WindowMap {
  const entry = map[id];
  if (entry?.kind === 'detached') return raiseWindow(map, id);
  const bounds = kindBounds('detached', space);
  const index = Object.values(map).filter(item => item.kind === 'detached').length;
  const rect = cascadeFloat(defaultFloatRect(bounds), index, bounds);
  return renumber({ ...map, [id]: { kind: 'detached', rect, z: topZ(map) + 1 } });
}

export function closeWindow(map: WindowMap, id: string): WindowMap {
  if (!map[id]) return map;
  const next = { ...map };
  delete next[id];
  return renumber(next);
}

export function raiseWindow(map: WindowMap, id: string): WindowMap {
  const entry = map[id];
  if (!entry) return map;
  const top = topZ(map);
  if (entry.z >= top) return map;
  return renumber({ ...map, [id]: { ...entry, z: top + 1 } });
}

/** A maximized or minimized window has no box to drag, so movement is refused. */
function movable(entry: ServiceWindow | undefined): entry is ServiceWindow {
  return Boolean(entry) && !entry?.restore && !entry?.minimized;
}

/** How far past the canvas edge a drag has to travel before it lets go. */
export const HANDOFF_MARGIN = 48;

/** The part of the title bar a person actually drags by. */
function grabPoint(rect: FloatRect): { x: number; y: number } {
  return { x: rect.x + Math.min(140, Math.max(30, rect.width / 2)), y: rect.y + 12 };
}

function canvasBox(space: WindowSpace): (FloatViewport & { left: number; top: number }) | null {
  // Without an origin the two surfaces cannot be translated into each other,
  // so the drag stays on the surface the window already belongs to.
  if (!space.canvas || !space.canvasBox) return null;
  return { ...space.canvas, left: space.canvasBox.left, top: space.canvasBox.top };
}

function insideCanvas(
  point: { x: number; y: number },
  box: FloatViewport & { left: number; top: number },
): boolean {
  return (
    point.x >= box.left &&
    point.x <= box.left + box.width &&
    point.y >= box.top &&
    point.y <= box.top + box.height
  );
}

/** Whether the point has left the canvas by more than the handoff margin. */
function pastCanvas(
  point: { x: number; y: number },
  box: FloatViewport & { left: number; top: number },
): boolean {
  return (
    point.x < box.left - HANDOFF_MARGIN ||
    point.x > box.left + box.width + HANDOFF_MARGIN ||
    point.y < box.top - HANDOFF_MARGIN ||
    point.y > box.top + box.height + HANDOFF_MARGIN
  );
}

/**
 * Moves a window, and lets it change surface when the drag crosses the boundary.
 *
 * A module could already be opened on the Workspace or floated over the app, but
 * not carried between them: a popped-out room stayed a float no matter where it
 * was dragged, because its record kept saying `detached` and a canvas is
 * measured in different pixels. Taking a float onto the board now parks it
 * there, and pushing a window off the board hands it back to the viewport — so
 * one drag is the whole gesture, the same way a service is dragged in from the
 * rail. The margin is what keeps a window that merely touches an edge from
 * jumping surfaces by accident.
 */
export function moveWindow(
  map: WindowMap,
  id: string,
  dx: number,
  dy: number,
  space: WindowSpace,
): WindowMap {
  const entry = map[id];
  if (!movable(entry)) return map;
  const bounds = kindBounds(entry.kind, space);
  const moved = { ...entry.rect, x: entry.rect.x + dx, y: entry.rect.y + dy };

  const box = canvasBox(space);
  if (box) {
    if (entry.kind === 'detached') {
      if (insideCanvas(grabPoint(moved), box)) {
        const rect = clampCanvasRect(
          { ...moved, x: moved.x - box.left, y: moved.y - box.top },
          { width: box.width, height: box.height },
        );
        return { ...map, [id]: { ...entry, kind: 'canvas', rect } };
      }
    } else {
      const grab = grabPoint(moved);
      if (pastCanvas({ x: grab.x + box.left, y: grab.y + box.top }, box)) {
        const rect = clampFloatRect(
          { ...moved, x: moved.x + box.left, y: moved.y + box.top },
          space.viewport,
        );
        return { ...map, [id]: { ...entry, kind: 'detached', rect } };
      }
    }
  }

  const rect =
    entry.kind === 'canvas'
      ? clampCanvasRect(moved, bounds)
      : dragFloat(entry.rect, dx, dy, bounds);
  if (rect.x === entry.rect.x && rect.y === entry.rect.y) return map;
  return { ...map, [id]: { ...entry, rect } };
}

export function resizeWindow(
  map: WindowMap,
  id: string,
  direction: ResizeDirection,
  dx: number,
  dy: number,
  space: WindowSpace,
): WindowMap {
  const entry = map[id];
  if (!movable(entry)) return map;
  const bounds = kindBounds(entry.kind, space);
  const rect =
    entry.kind === 'canvas'
      ? resizeEdges(entry.rect, direction, dx, dy, bounds)
      : resizeFloat(entry.rect, dx, dy, bounds);
  if (
    rect.x === entry.rect.x &&
    rect.y === entry.rect.y &&
    rect.width === entry.rect.width &&
    rect.height === entry.rect.height
  ) {
    return map;
  }
  return { ...map, [id]: { ...entry, rect } };
}

/**
 * Fill the surface; the second call (or the restore button) puts the box back.
 *
 * A detached window fills the *content* surface, so maximizing it leaves the
 * app's own title strip and status bar uncovered instead of putting its corner
 * buttons under the native caption buttons.
 */
export function toggleMaximize(map: WindowMap, id: string, space: WindowSpace): WindowMap {
  const entry = map[id];
  if (!entry) return map;
  const bounds = kindBounds(entry.kind, space);
  if (entry.restore) {
    return {
      ...map,
      [id]: { ...entry, rect: clampFor(entry.kind, entry.restore, bounds), restore: undefined, minimized: false },
    };
  }
  const x = entry.kind === 'detached' ? (bounds.left ?? 0) : 0;
  const y = entry.kind === 'detached' ? (bounds.top ?? 0) : 0;
  return {
    ...map,
    [id]: {
      ...entry,
      rect: { x, y, width: bounds.width, height: bounds.height },
      restore: entry.rect,
      minimized: false,
    },
  };
}

/**
 * Minimizing keeps the guest mounted. The window stops being painted and stops
 * taking input, but the page behind it is not torn down, so a chat client keeps
 * its connection exactly as a parked module does.
 */
export function toggleMinimize(map: WindowMap, id: string): WindowMap {
  const entry = map[id];
  if (!entry) return map;
  return { ...map, [id]: { ...entry, minimized: !entry.minimized } };
}

/**
 * Re-fits every window after the surface changed. Returns the same map when
 * nothing moved, so callers can put it straight into a state setter without
 * causing a render loop.
 */
export function clampWindows(map: WindowMap, space: WindowSpace): WindowMap {
  let changed = false;
  const next: WindowMap = {};
  for (const [id, entry] of Object.entries(map)) {
    const bounds = kindBounds(entry.kind, space);
    const rect = clampFor(entry.kind, entry.rect, bounds);
    const restore = entry.restore ? clampFor(entry.kind, entry.restore, bounds) : undefined;
    if (
      rect.x !== entry.rect.x ||
      rect.y !== entry.rect.y ||
      rect.width !== entry.rect.width ||
      rect.height !== entry.rect.height
    ) {
      changed = true;
      next[id] = { ...entry, rect, restore };
    } else {
      next[id] = entry;
    }
  }
  return changed ? next : map;
}

export function windowsOfKind(map: WindowMap, kind: WindowKind): string[] {
  return Object.entries(map)
    .filter(([, entry]) => entry.kind === kind)
    .sort((a, b) => a[1].z - b[1].z)
    .map(([id]) => id);
}

export function minimizedWindows(map: WindowMap, kind: WindowKind): string[] {
  return windowsOfKind(map, kind).filter(id => Boolean(map[id]?.minimized));
}

/** Inline style for a window living on the canvas (canvas-relative pixels). */
export function canvasWindowStyle(rect: FloatRect, z: number): Record<string, string | number> {
  return {
    position: 'absolute',
    inset: 'auto',
    left: `${rect.x}px`,
    top: `${rect.y}px`,
    width: `${rect.width}px`,
    height: `${rect.height}px`,
    zIndex: z,
  };
}
