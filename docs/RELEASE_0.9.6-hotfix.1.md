# Kryvex 0.9.6-hotfix.1: the pause holds, the float stays reachable, Back stays in the page

Prepared 2026-12-05 for the `v0.9.6-hotfix.1` tag. This is a hotfix batch, so the
version line stays at **0.9.6** and the build wears the `-hotfix.1` suffix
([UPDATES.md](UPDATES.md)). Everything in 0.9.6 is included.

The batch is three commits of code and documentation over 25 files (+1,170 / -128
lines) on 5 December 2026, plus this record and its installer capture. It answers
three reports that arrived together: YouTube kept playing
after Pause, a floated module could end up under the title strip with its own
close and float controls unreachable, and the mouse Back button switched modules
instead of stepping the page. Each one is fixed at the shared layer it belongs
to. A per-service patch would have hidden all three.

> **Nothing on `main` is live until this tag runs the Release workflow.** The
> `windows` job builds the two installers and attaches them to the release; the
> web job publishes the renderer to `gh-pages`, and no push to `main` publishes
> either. [Wizard capture](#wizard-capture) covers the one artefact that records
> what the installer itself displayed, on a real Windows run.

## What changed

### One owner for a pause, and it outlives the guest (`electron/media.ts`, `electron/media-rules.ts`)

`9f6f1f3` is the pause half. The transport had two owners: the main process wrote
a lock into the page, while the renderer independently muted and guarded by
visibility. They could disagree, and either one could undo the other. The intent
was also kept per `webContents`, which is the wrong lifetime: a parked module
comes back as a **new guest** in the same frame, so the pause was dropped on the
way back to a service and the site resumed itself. Sampling only the top document
had the same shape of hole for a player inside a frame.

`MediaTracker` is now the single owner, and it splits what used to be one flag
into two sets keyed by service partition: `explicitPause` (the dock's Pause) and
`autoPause` (pause while the service is hidden). Background playback is
unchanged: a parked service keeps playing, and only `pause when hidden` stops it.
The renderer no longer mutes in place of pausing and no longer keeps a guard of
its own; `Webview.tsx` keeps the mute control, and `ServiceStage.tsx` reports
whether the service is hidden so the main process can place the automatic hold.

The lock is written into the page and into every frame, and re-applied on attach,
`dom-ready`, `did-navigate`, each frame load and every guest rebuild. It is
released in exactly two ways: the dock's Play, which clears the intent *before*
it touches the page so nothing an earlier pause installed can cancel it, and a
real trusted gesture inside the page. A `destroyed` guest now drops only the
automatic hold; the explicit intent survives, which is what makes the pause hold
across the switch that used to lose it. Samples are merged across the document's
frames, so a player embedded in an iframe is seen and paused like any other.

`tests/media-pause.test.ts` covers the explicit and automatic holds separately,
the merge across frames and the release rules; `tests/media-rules.test.ts`
follows the new sample fields.

### Floats live inside the content surface (`src/App.tsx`, `src/lib/floating.ts`, `src/lib/workspace.ts`)

`9f6f1f3` is also the float half, and its cause is geometric. Float geometry was
clamped to the **viewport**, so a frame could be dragged, cascaded or maximized
into the title band. That band is a `-webkit-app-region: drag` strip with the
native `titleBarOverlay` caption buttons on it, so a frame parked there keeps its
own header underneath an area that swallows every click: the close, float and
maximize controls were painted but not reachable. That is the state the report's
screenshot captures.

`App.tsx` measures `.app-main` — the routed content surface under the title band
— with a `ResizeObserver` and hands that box to `windowSpace().viewport`, so the
clamps, maximize and cascade in `src/lib/floating.ts` and `src/lib/workspace.ts`
all work inside the surface instead of the window. The floating feature itself is
untouched, and a floating frame now carries an accent ring
(`src/styles.css`), so the state is visible without reading the header.

`tests/floating.test.ts` and `tests/workspace.test.ts` cover the surface origin
in the clamps and in maximize.

### Back and Forward are the service's history (`electron/navigation-rules.ts`, `electron/main.ts`, `electron/preload.ts`)

`9f6f1f3` is the third fix. Electron delivers the Windows browser buttons as an
`app-command`, and nothing claimed it, so the press fell through to the host
window's own history — the hash router — which walked `#/service/… → #/services`
and switched modules. That was measurable in the running app: `history.back()`
moved the shell's route, not the page.

The main process now handles `win.on('app-command')` and steps the **front**
guest's `navigationHistory`, and `Alt+Left`, `Alt+Right`, `BrowserBack` and
`BrowserForward` in the renderer reach the same `stepServiceHistory()`, so the
mouse buttons and the keyboard cannot drift apart. `electron/navigation-rules.ts`
holds the decision — which guest is front, whether it can go back or forward, and
a 160 ms window for one physical press that arrives twice — with no Electron
dependency, so it is unit-tested. There is no fallback: a press with no history
changes neither the page nor the module. The shell's own Back/Forward stays a
separate thing, and when no service is front the capture-phase key guard in
`App.tsx` steps out of the way.

`tests/navigation-rules.test.ts` is new.

### The portable update path, and the paperwork (`scripts/verify-self-update.cjs`, `docs/UPDATES.md`)

`e20e861` adds `--portable` to the updater harness. A portable build detects
itself from `PORTABLE_EXECUTABLE_FILE`, which only the packaged launcher sets, so
the harness launches the real Portable EXE and asserts the four things a release
can break silently: the older build is offered the new version, the Portable asset
is what comes down rather than the Setup installer, its digest is the one the
release publishes, and handing the file over neither quits the app nor
reinstalls anything. `docs/UPDATES.md` names it in step 2 of the release
procedure.

`32b0fc7` is the record stage: `package.json`, the service-worker cache name and
the `## Prepared` section the cut's preflight reads.

## Verification

Run on the Windows machine that prepared this record, before the tag:

| Check | Result |
| --- | --- |
| `pnpm typecheck` (renderer and electron configs) | pass |
| `pnpm test` | 1,311 tests in 110 files pass |
| `pnpm build` (inside `pnpm package:win`) | pass |
| `node scripts/audit-i18n.cjs` | no hardcoded UI strings in 62 renderer files |
| `node scripts/verify-service-ux.cjs` | pass, including both parked-playback checks |
| `node scripts/check-release-record.cjs --all` | PASS |

What the desktop harnesses actually drove, rather than asserted from a unit test:

- **Back and Forward** — `WM_APPCOMMAND` with `APPCOMMAND_BROWSER_BACKWARD` and
  `FORWARD` posted to the running window's `HWND`, because injecting a physical
  mouse press would mean driving the real cursor. The guest walked
  `/one → /two → /one → /two` while the shell's hash stayed on
  `#/service/s-nav`; a press with nothing left to go back to changed neither the
  page nor the module.
- **Floats** — one floating frame, inside the content area (`y 292` against a
  surface top of `52`); Maximize filled exactly the measured surface
  (`248,52 1192×824`); the close button hit-tested to itself at the default size
  and when maximized; **Back to services** restored `#/service/s-audio`;
  floating twice left one frame; the X removed the frame.
- **Pause** — the dock held a fixture page (`{"paused":true,"locked":true}`)
  across a switch that rebuilt the guest (`id 4 → 5`) and across a reload, both
  of which resumed the page before this batch; Play cleared it; the dock's Pause
  and Play reached a player inside a same-origin iframe; a `pause when hidden`
  module was paused rather than muted while hidden and was not resumed when
  shown; one playing entry at a time.

**Not executed here.** No physical XBUTTON1 press was injected. YouTube, Spotify
and SoundCloud were not driven live in this pass: their site selectors stay
unit-tested and the dock path they use is the generic one the fixture exercises.
A player behind a cross-origin frame is reached by the same per-frame script, but
only a same-origin frame was measured. The accent ring on a floating frame was
not visually inspected. Restored float positions from an older state file were
not exercised.

## Artifacts

Produced by the Release workflow on the `v0.9.6-hotfix.1` tag
(`windows-latest`, Node 22, pnpm 10) and attached to the release:

| File | Size | SHA-256 |
| --- | --- | --- |
| `Kryvex-Setup-0.9.6-hotfix.1-x64.exe` | 138,350,568 B | `26567e1acad022ac00e317e7b661a5d3723882178f441875743e136ace5c76dc` |
| `Kryvex-Portable-0.9.6-hotfix.1-x64.exe` | 138,106,724 B | `f11a46e465355d025bcf7b379f15655ff8c02fe3c174874a641d0fa7368a3f99` |

`pnpm release:sync` copies both sizes and digests into this table and into
`PROJECT_STATUS.md` from the release's own asset facts, so neither is typed from a
terminal or copied by hand. `SHA256SUMS.txt` travels with the pair, and the in-app
updater verifies the download against it. Both EXEs are **unsigned**, so Windows
SmartScreen still shows its unknown-publisher prompt on first run.

## Wizard capture

The Release workflow runs `node scripts/check-release-record.cjs` before it
builds, and that gate fails a tag whose record has no installer wizard capture.

The capture for this version is committed at
`docs/media/releases/0.9.6-hotfix.1-wizard/`: `wizard.json`, `capture.md` and the
page screenshots. It was recorded on Windows from the Setup EXE this batch built,
by the command in step 3 of **Release procedure** ([UPDATES.md](UPDATES.md)),
which names the installer explicitly — a bare `pnpm release:wizard` captures
whatever `releases/latest` serves, and a hotfix shares the numeric version of the
release it patches, so it would archive over 0.9.6's capture instead.

The pages it recorded, in order: **Choose Installation Options → Choose Install
Location → Installing → Completing Kryvex Setup**, with the installer's own exit
code recorded as 0. The Installing page ran for 21.4 s rather than being skipped,
which is what distinguishes a real install from a wizard that was clicked
through. The first page names the existing per-user installation at `C:\Kryvex`
and says it will reinstall or upgrade it, which is what the run did; the finish
page relaunched the app, and the harness closed the four Kryvex processes that
launch left behind.

## Upgrading

1. Once published, run `Kryvex-Setup-0.9.6-hotfix.1-x64.exe`, or update an
   installed 0.9.6 build from **Settings → Updates**.
2. Portable builds never self-replace: **Show downloaded file** opens Explorer so
   the new portable EXE can be run after Kryvex is closed.
3. Existing services, sessions, bookmarks, history, wallpapers, user scripts,
   pairings and settings are untouched by an upgrade.
