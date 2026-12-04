# Kryvex 0.9.6: a pause that stays paused, and a dock that reaches into frames

Prepared 2026-12-04 for the `v0.9.6` tag. It patches the 0.9.5 line: the media
transport, the review items the previous record left open, and the harness and
sync repairs that came with them. Everything in 0.9.5 through 0.9.5-hotfix.11 is
included.

The batch is seven commits over 18 files (+1,102 / -68 lines) between 3 and
4 December 2026, and it answers one complaint: pressing Pause in the media dock
did not keep the audio stopped. Switching service and coming back resumed it, a
site that autoplayed the next clip resumed it, and a player that rebuilt its own
element resumed it. The fix is the first two sections below. The rest is the
paperwork and harness work that was already carrying the last release.

> **Nothing on `main` is live until this tag runs the Release workflow.** The
> `windows` job builds the two installers and attaches them to the release; the
> web job publishes the renderer to `gh-pages`, and no push to `main` publishes
> either. [Wizard capture](#wizard-capture) covers the one artefact that records
> what the installer itself displayed, on a real Windows run.

## What changed

### An explicit pause outlives the page (`electron/media-rules.ts`, `electron/media.ts`)

`ad74a9c` replaced the transport's blind click with a resolved command. The dock's
sample of the playing state can be up to four seconds old, and every site's
transport button is a toggle, so a click could turn a Pause into a Play; and
nothing recorded that the user had asked for silence, so autoplay, a focus change
or a rebuilt element could undo it.

Pause and Play now press the site's own control (`.ytp-play-button`,
`control-button-playpause`, SoundCloud's `.playControl`) only when its label
advertises that direction, and then make the document agree: every `video` and
`audio` element is paused, and playback only counts as resumed when something is
actually running. Nothing is muted in place of being paused, and `next`,
`previous`, volume, repeat, mute and the Media Session metadata are untouched.

An explicit pause is remembered per service **partition** rather than per guest,
so it survives a navigation and a rebuilt frame, and it is a different thing from
`pause when hidden`, which belongs to the service lifecycle. The intent is
written into the page as `window.__kryvexMediaPause` plus one capture-phase
`play`/`playing` listener, which pauses anything that tries to start. A trusted
click or keypress in the page is the user asking for sound, so it lifts the lock
within 1.2 s and the site's own play button keeps working; a programmatic click
does not, which is what stops a pause from undoing itself. The lock is re-applied
on `dom-ready`, 1.2 s after `did-navigate` and in every frame, so a page that
navigates or an embedded player that loads late comes up paused. Repeat never
restarts a clip that is explicitly paused, a sample that shows playback with no
lock clears the intent rather than pausing under the user, and Play clears the
intent before it touches the page so nothing an earlier pause installed can
cancel the playback the user asked for. Closing the guest drops the intent.

`tests/media-pause.test.ts` is new: 16 cases that drive the real page scripts
against a fake document, including the toggle that advertises the wrong
direction, an autoplay that fires during the command, and a trusted gesture
lifting the lock. `scripts/verify-service-ux.cjs` drives the built app for the
same behaviour on a local page, and `docs/SERVICE_UX.md` and `docs/TESTING.md`
carry the design and the dated test record.

### The dock's volume and repeat reach an embedded player (`electron/media.ts`)

`d01883d` closed the gap the pause fix left open. The lock already reached every
frame, but the volume and repeat guard was written into the guest's own document
only, so a player embedded in a frame ignored both. `applyGuard` now goes through
the same `run()` helper as the lock and the transport, and `did-frame-finish-load`
re-applies it, so a frame that arrives after the user changed the volume is caught
on load. The guard script was already document-scoped, so each frame gets its own
listeners and its own `ended`; a restart the frame refuses reloads the frame, not
the page.

The harness proves it against the `/embed` fixture: the embedded player's volume
follows the dock, a frame created after the change comes up at that volume with
the dock untouched, and with repeat on the embedded clip restarts at its own end.

### The previous record's review items (`src/views/Activity.tsx`, `src/lib/i18n-*.ts`, `docs/LEGAL.md`)

`106ca20` finished what the hotfix.11 review left open: the Activity Center's copy
and its translations, one page-menu string, and the policy revisions in
`docs/LEGAL.md`.

### Harness and paperwork repairs (`scripts/verify-batch.cjs`, `scripts/sync-published-release.cjs`)

`05f3a19` put the context-menu harness into the browser batch, where every push to
`main` re-runs it. `1bebb9b` made the post-publish sync read a Windows checkout:
the transforms match line ends, and a CRLF working copy defeated them. `d2517e4`
and `f30d4b3` are the paperwork itself, the close of hotfix.11 and the record
stage of this version.

## Verification

Run on the Windows machine that prepared this record, before the tag:

| Check | Result |
| --- | --- |
| `pnpm typecheck` (renderer and electron configs) | pass |
| `pnpm test` | 1,297 tests in 109 files pass |
| `pnpm build` (inside `pnpm package:win`) | pass |
| `node scripts/audit-i18n.cjs` | no hardcoded UI strings in 62 renderer files |
| `node scripts/verify-service-ux.cjs` | pass, including the six pause, frame and release checks |
| `node scripts/check-release-record.cjs --all` | PASS |

What the service UX harness actually drives, rather than asserts from a unit test:
the dock's transport on a local page, an autoplay attempt while paused, an element
inserted after the pause, a switch away and back, an embedded frame that receives
the lock and the guard, and Play releasing both.

**Not run here:** the other Electron harnesses in this batch (palette, userscripts,
rooms, capture, service appearance, sign-in pop-up). Each was proven by its own
commit on a Windows runner, and the CI batch re-runs them on pushes to `main`, not
on the tag. Nothing here was exercised on macOS or Linux.

## Artifacts

Produced by the Release workflow on the `v0.9.6` tag
(`windows-latest`, Node 22, pnpm 10) and attached to the release:

| File | Size | SHA-256 |
| --- | --- | --- |
| `Kryvex-Setup-0.9.6-x64.exe` | 138,346,796 B | `030ad11cedcb8b1ae30a94f256dc2716ca8f478800a2fc39d6058d0a9b3ff65b` |
| `Kryvex-Portable-0.9.6-x64.exe` | 138,103,013 B | `7c3a7ec94abafd8894b933dec8c767a1e40eeff10e868c96743af6680d7edd87` |

`pnpm release:sync` copies both sizes and digests into this table and into
`PROJECT_STATUS.md` from the release's own asset facts, so neither is typed from a
terminal or copied by hand. `SHA256SUMS.txt` travels with the pair, and the in-app
updater verifies the download against it. Both EXEs are **unsigned**, so Windows
SmartScreen still shows its unknown-publisher prompt on first run.

## Wizard capture

The Release workflow runs `node scripts/check-release-record.cjs` before it
builds, and that gate fails a tag whose record has no installer wizard capture.

The capture for this version is committed at
`docs/media/releases/0.9.6-wizard/`: `wizard.json`, `capture.md` and three page
screenshots. It was recorded on Windows from the Setup EXE this batch built, by
the command in step 3 of **Release procedure** ([UPDATES.md](UPDATES.md)), which
names the installer explicitly rather than capturing whatever `releases/latest`
serves.

The pages it recorded, in order: **Choose Installation Options → Installing →
Completing Kryvex Setup**, with the installer's own exit code recorded as 0. The
Installing page ran for 18.3 s rather than being skipped, which is what
distinguishes a real install from a wizard that was clicked through. This run saw
the **Choose Install Location** page and lost it: the dialog advanced before its
picture was taken, so the archive holds three pages rather than four. It is named
here instead of being dropped silently. The installer upgraded the existing
per-user installation at `C:\Kryvex`, which is what the first page says it will
do.

`node scripts/check-release-record.cjs --all` passes locally for every record,
including this one, so the tag's first gate has nothing left to refuse.

## Upgrading

1. Once published, run `Kryvex-Setup-0.9.6-x64.exe`, or update an installed
   0.9.5 build from **Settings → Updates**.
2. Portable builds never self-replace: **Show downloaded file** opens Explorer so
   the new portable EXE can be run after Kryvex is closed.
3. Existing services, sessions, bookmarks, history, wallpapers, user scripts,
   pairings and settings are untouched by an upgrade.
