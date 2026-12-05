# Kryvex: Project Status

**Product:** Kryvex Desktop 0.9.5-hotfix.9, a modular Electron workspace where web apps
become isolated, themed service apps, plus Kryvex Web, an installable PWA built
from the same renderer: mounted once, kept running, with native
desktop notifications, unread badges, sandboxed sign-in popups, persistent
sessions and per-service session clearing. It also has rooms with presence,
chat and screen share, Vexium Core running a reviewed local model over loopback, a
first-run theme gallery, an opt-in wallpaper backdrop and a restorable browser
session, a persistent download history, find-in-page and page zoom,
history/bookmarks, a persisted torrent queue that restores paused, a Chromium
engine panel that exposes real launch switches and page preferences,
microphone/camera prompts for web calls, HTTPS upgrades,
tracking-parameter stripping, per-site fingerprint farbling and a shared
download location. Five in-house secret tools sit behind their own gated tab
beside the modules: Lexium, the media player, the gated 8-bit emulator, Disk
pulse, a local drive analyzer with a guarded cleaner that scans in its own
worker thread, and Kryvex Link, the paired phone companion. Fictional
element `x529`, symbol `Kx`, tagline
“Precision in Every Connection.”

**Repository:** https://github.com/XiONDiGiTaL/Kryvex (public, `main`, no
force-push). Working directory remains `X:\Veyra`.

**Naming risk (open):** an existing KRYVEX AI platform, a KRYVEX password
vault, ~38 GitHub repos, a Play developer account and an unrelated salt-mill
mark use the name. The identity is fully tokenized, so a rename is cheap. No
domain purchase, store listing or paid brand spend without counsel clearance.
See `docs/ENGINEERING_DECISIONS.md` (ED-002). Gatherium is the fallback name.

## Released (2026-12-05, 0.9.6-hotfix.1)

The `v0.9.6-hotfix.1` tag ran the Release workflow and published a stable
release, not a draft or a prerelease, at 2026-12-05T12:41:53Z.
`releases/latest` answers `v0.9.6-hotfix.1`.

| File | Size | SHA-256 |
| --- | --- | --- |
| `Kryvex-Setup-0.9.6-hotfix.1-x64.exe` | 138,350,568 B | `26567e1acad022ac00e317e7b661a5d3723882178f441875743e136ace5c76dc` |
| `Kryvex-Portable-0.9.6-hotfix.1-x64.exe` | 138,106,724 B | `f11a46e465355d025bcf7b379f15655ff8c02fe3c174874a641d0fa7368a3f99` |

`SHA256SUMS.txt` (207 B) travels with them and matches both digests, so
the in-app updater accepts this release.

The batch is three reported defects, each fixed at the layer it belongs to
instead of per service. Pause had two owners and lost its intent when a parked
module came back as a new guest, so a service could resume itself; the main
process is now the only owner. Floats were clamped to the viewport, so one could
sit under the title band with its own controls unreachable; they clamp to the
measured content surface now. The mouse Back button was answered by the shell's
router and switched modules; it steps the front service's own history now. Full
record: [RELEASE_0.9.6-hotfix.1.md](docs/RELEASE_0.9.6-hotfix.1.md).

`pnpm typecheck`, `pnpm test`, `pnpm build`, the i18n audit and the service UX
harness were run on the Windows machine that prepared this record, and all pass.
Nothing is live until the `v0.9.6-hotfix.1` tag runs the Release workflow.

## Released (2026-12-04, 0.9.6)

The `v0.9.6` tag ran the Release workflow and published a stable
release, not a draft or a prerelease, at 2026-12-04T20:14:04Z.
`releases/latest` answers `v0.9.6`.

| File | Size | SHA-256 |
| --- | --- | --- |
| `Kryvex-Setup-0.9.6-x64.exe` | 138,346,796 B | `030ad11cedcb8b1ae30a94f256dc2716ca8f478800a2fc39d6058d0a9b3ff65b` |
| `Kryvex-Portable-0.9.6-x64.exe` | 138,103,013 B | `7c3a7ec94abafd8894b933dec8c767a1e40eeff10e868c96743af6680d7edd87` |

`SHA256SUMS.txt` (189 B) travels with them and matches both digests, so
the in-app updater accepts this release.

The batch is the media dock finally obeying an explicit pause. Pause and Play are
resolved commands now rather than a blind click on a toggle whose state can be
seconds old, and a pause is remembered for the service, written into the page and
re-applied on navigation, on autoplay and in every frame, so a site cannot resume
itself once the user has asked for silence. The dock's volume and repeat reach a
player embedded in a frame for the same reason the lock does. Around it: the
Activity Center copy and the policies corrected from the last record's review,
the context-menu harness moved into the browser batch, and the post-publish sync
reading a Windows checkout. Full record:
[RELEASE_0.9.6.md](docs/RELEASE_0.9.6.md).

`pnpm typecheck`, `pnpm test`, `pnpm build`, the i18n audit and the service UX
harness were run on the Windows machine that prepared this record, and all pass.
Nothing is live until the `v0.9.6` tag runs the Release workflow.

## Released (2026-12-04, 0.9.5-hotfix.11)

The `v0.9.5-hotfix.11` tag ran the Release workflow and published a stable
release, not a draft or a prerelease, at 2026-12-04T03:26:52Z.
`releases/latest` answers `v0.9.5-hotfix.11`.

| File | Size | SHA-256 |
| --- | --- | --- |
| `Kryvex-Setup-0.9.5-hotfix.11-x64.exe` | 138,343,984 B | `f910f7029826195ee9e7e70b661fade6bf96aa0ae3d0922009bca93a85efedcc` |
| `Kryvex-Portable-0.9.5-hotfix.11-x64.exe` | 138,100,122 B | `1a506722dd56edcbc3cd773e3fd1770ce97b9d5ad74060a583c858a5b7720260` |

`SHA256SUMS.txt` (209 B) travels with them and matches both digests, so
the in-app updater accepts this release.

The batch is the one the context menus were missing. Right-clicking a page now
offers what a browser's menu offers — copy, cut and paste, back and forward, a
link's address, image and page saves, print, screenshot, zoom, source, inspect,
and Send to… for every installed service — built from what was actually clicked,
in a service frame and in a browser tab alike. A tab strip entry duplicates,
pins, mutes and closes; an image can be saved through the app's own save dialog.
The same weeks carry the palette's search across services, history, bookmarks and
downloads, the Activity Center, the service sign-in return leg, stylesheet
theming for a service, the phone link's firewall scope, and the repair of two
harnesses that had been reporting green without doing their work. Full record:
[RELEASE_0.9.5-hotfix.11.md](docs/RELEASE_0.9.5-hotfix.11.md).

`pnpm typecheck`, `pnpm test`, `pnpm build`, the i18n audit, the context-menu
harness and `node scripts/check-release-record.cjs --all` were run on the Windows
machine that prepared this record, and all pass. Nothing is live until the
`v0.9.5-hotfix.11` tag runs the Release workflow.

## Released (2026-11-07, 0.9.5-hotfix.10)

The `v0.9.5-hotfix.10` tag ran the Release workflow and published a stable
release, not a draft or a prerelease, at 2026-11-07T06:59:10Z.
`releases/latest` answers `v0.9.5-hotfix.10`.

| File | Size | SHA-256 |
| --- | --- | --- |
| `Kryvex-Setup-0.9.5-hotfix.10-x64.exe` | 138,325,261 B | `ae1f87d935f8cd0f53b7ce22663d4598e94eafe2320c9d2ad99541b21e20cc61` |
| `Kryvex-Portable-0.9.5-hotfix.10-x64.exe` | 138,081,374 B | `2559ecb446f77255c68ea85534fa09be99ab3d20d7b7b8edd6e34bdf789d93e8` |

`SHA256SUMS.txt` (209 B) travels with them and matches both digests, so
the in-app updater accepts this release.

The batch is about the phone link's first-run failure. The pairing code is
re-rolled when it expires instead of being displayed after it can no longer
pair; a **Connection check** card reports what Windows Firewall says about the
link and probes `/api/hello` on each advertised address from this machine;
**Allow through the firewall** adds one inbound TCP rule for 43110–43129 scoped
to `remoteip=LocalSubnet` on any profile, so a Wi-Fi Windows classifies as
Public is no longer a silent block; a paired phone reports its battery as
`82% ⚡`; **Google Messages** joins the catalogue as a preset
(`messages.google.com/web`, taking it to 180 presets) and **Phone Link** gets a
launcher that opens Microsoft's own app, which cannot be embedded. Full record:
[RELEASE_0.9.5-hotfix.10.md](docs/RELEASE_0.9.5-hotfix.10.md).

`node scripts/check-release-record.cjs` gates the tag on the wizard capture: the
record's `## Wizard capture` section, the
`docs/media/releases/0.9.5-hotfix.10-wizard` page images it links, and a
`wizard.json` beside them. That capture has to be recorded on Windows — it is a
native installer dialog, not a page Kryvex renders — by `pnpm release:cut` on
the machine that cuts the tag or by the **Wizard capture** workflow, which
builds the Setup EXE on a Windows runner and commits the archive to `main`. The
gate is what makes a tag wait for it, and it is the same check that stopped the
first `v0.9.5-hotfix.9` push from publishing anything. That workflow recorded
this version's capture on 2026-11-07 — four pages, installer exit 0, under
`docs/media/releases/0.9.5-hotfix.10-wizard` — so the gate passes for
`0.9.5-hotfix.10`.

No suite was run for this record. The change was prepared on a Linux runner with
no pnpm and no registry access, so `pnpm typecheck`, `pnpm test` and
`pnpm verify:link` are recorded as not run, not as passing; the tag's workflow
runs all three before it packages anything.

## Released (2026-11-02, 0.9.5-hotfix.9)

The `v0.9.5-hotfix.9` tag ran the Release workflow to completion — both jobs
succeeded — and published a stable release, not a draft or a prerelease, at
2026-11-02T03:25:05Z. `releases/latest` answers `v0.9.5-hotfix.9`.

| File | Size | SHA-256 |
| --- | --- | --- |
| `Kryvex-Setup-0.9.5-hotfix.9-x64.exe` | 138,319,761 B | `94e44b5381dfc61db52ac7d0f75d88bcade9d767996d08a42d9aef33f7034b4e` |
| `Kryvex-Portable-0.9.5-hotfix.9-x64.exe` | 138,075,929 B | `7c71518eb039e1293d5c742507d3de88485c0d58a67bd3318f31ce09884b8b3d` |

`SHA256SUMS.txt` (207 B) travels with them and matches both digests, so the
in-app updater accepts this release. `gh-pages` was force-pushed from the same
tag: `https://xiondigital.net/Kryvex/` answers HTTP 200 and the bundle it serves,
`assets/main-ChjyKzae.js`, carries the `xiondigital.net Edition` entry, so the
web client is the hotfix.9 renderer.

The batch adds the **xiondigital.net Edition**, the eighty-first theme and third
creator plugin: the site's own `#050607` ground and `#3F80FF` blue read from its
live stylesheets, the Special XiØN Edition's glass sheen and liquid fills at a
calmer pace, the site's real X mark bundled and recoloured through a CSS mask,
and that blue repeated as hairline accents on the header, rail, hero, status bar
and a small domain chip. Full record:
[RELEASE_0.9.5-hotfix.9.md](docs/RELEASE_0.9.5-hotfix.9.md).

The tag's first push published nothing. It went out before the installer wizard
had been captured, so run 28 stopped at `scripts/check-release-record.cjs` — the
record linked a capture directory that did not exist — and every step after it,
including both jobs' deliverables, was skipped. The capture was then taken from
the Setup EXE built at that commit (four pages, installer exit 0, the install
page naming `Kryvex 0.9.5-hotfix.9` out of the dialog's own controls),
`pnpm release:check` passed, and the tag was moved onto the commit carrying it.
A first capture attempt recorded three pages: the install-location page rewrites
its space-available text while the picture is settling, which read as the page
having advanced, and a second run recorded all four.

## Released (2026-10-31, 0.9.5-hotfix.8)

The `v0.9.5-hotfix.8` tag ran the Release workflow to completion — both jobs
succeeded — and published a stable release, not a draft or a prerelease, at
2026-10-31T01:01:01Z. `releases/latest` answers `v0.9.5-hotfix.8`.

| File | Size | SHA-256 |
| --- | --- | --- |
| `Kryvex-Setup-0.9.5-hotfix.8-x64.exe` | 138,291,522 B | `8927a33868ff49ebc9064fbe98d0e019acc0e2eef6a406353c42657b03295403` |
| `Kryvex-Portable-0.9.5-hotfix.8-x64.exe` | 138,047,637 B | `e99a5fdd67ed20e83af3ad88f7930bd04dbd8f2af5aa7c4311eeb8ad7e00111e` |

`SHA256SUMS.txt` (207 B) travels with them and matches both digests, so the
in-app updater accepts this release. `gh-pages` was force-pushed from the same
tag: `index` answers HTTP 200 at `https://xiondigital.net/Kryvex/` and the
served bundle reports this version. The worker deployed from the tag first named
the old `kryvex-web-0.9.5-hotfix.7-v1` cache because `public/sw.js` was not bumped
before the cut; the web client was then republished from `main` (gh-pages
`8cd1aff`, 2026-10-30) and the live worker now declares
`kryvex-web-0.9.5-hotfix.8-v1` beside the same bundle hash. Both installers are
unsigned.

The batch adds **userscripts** — Greasemonkey/Tampermonkey `.user.js` files
installed from a file, pasted source or a URL, matched by `@match`/`@include`/
`@exclude`, injected into browser tabs only, with a toolbar icon and a Settings
block that links to where scripts are published — **an address bar that selects
on click and ignores a page's own `pushState` churn**, and the **travel family**:
38 presets for flights, stays, cruises, rail, coaches and car hire, taking the
catalogue to 179 presets across sixteen categories. Full record:
[RELEASE_0.9.5-hotfix.8.md](docs/RELEASE_0.9.5-hotfix.8.md).

The sign-in fix from the previous batch was then traced end to end rather than
argued from source. `scripts/verify-signin-trace.cjs` (`pnpm verify:signin-trace`)
replays an OAuth-shaped redirect chain twice — the removed override restored in
place, then the shipped one — against a server that answers `429` after five
visits to the same entry point. The removed code reloaded the chain's first step
**2,260 times, collected 2,255 throttled answers and never delivered its POST**;
the shipped code walked it **once per hop with no throttled answer**. The same
harness then loads `accounts.google.com` with the production plumbing and records
the traffic through the DevTools protocol: **one submission, 31 requests, three
document responses all `200`, no repeated document, no failed load and no `429`**.
That flow ends on Google's *"This browser or app may not be secure"* page — its
embedded-browser policy, which no user-agent string defeats — so the sign-in
button in a module still cannot complete a Google login. What is fixed is the
storm: the app no longer restarts its own sign-in chain, and there is no `429`
left for it to cause.

## Released (2026-10-30, 0.9.5-hotfix.7)

The `v0.9.5-hotfix.7` tag ran the Release workflow to completion — both jobs
(`windows` in 3m00s, `web` in 35s) succeeded — and published a stable release,
not a draft or a prerelease, at 2026-10-30T20:17:24Z. `releases/latest` answers
`v0.9.5-hotfix.7`.

| File | Size | SHA-256 |
| --- | --- | --- |
| `Kryvex-Setup-0.9.5-hotfix.7-x64.exe` | 138,226,334 B | `9408c5640bd6b9055a07362748052504f419eb1b8a2cef163818fe2e17779686` |
| `Kryvex-Portable-0.9.5-hotfix.7-x64.exe` | 137,982,458 B | `3c12208c2e1a44de1958b469da4496efd28a9836ceff4b0e82efb7a0512a4b30` |

`gh-pages` was force-pushed from the same tag and the published worker names
`kryvex-web-0.9.5-hotfix.7-v1`; `index` answers HTTP 200 at
`https://xiondigital.net/Kryvex/` and the served bundle reports this version.
Both installers are unsigned. The batch adds **Send to Vexium** — selected text
from the browser or a Lexium transcript becomes a named, metadata-carrying
source Vexium can explain, summarize, compare and contradict — a catalogue of
143 presets across 15 categories with corrected Notion, Zoom and Copilot hosts,
a 21-tone palette with a true orange, bundled brand marks for every preset, and
the whole browser surface in Turkish. Full record:
[RELEASE_0.9.5-hotfix.7.md](docs/RELEASE_0.9.5-hotfix.7.md).

## Released (2026-10-28, 0.9.5-hotfix.6)

The `v0.9.5-hotfix.6` tag ran the Release workflow to completion — both jobs
(`windows`, `web`) succeeded — and published a stable release, not a draft or a
prerelease, at 2026-10-28T16:04:24Z. `releases/latest` answers `v0.9.5-hotfix.6`.

| File | Size | SHA-256 |
| --- | --- | --- |
| `Kryvex-Setup-0.9.5-hotfix.6-x64.exe` | 137,368,424 B | `e46a2ab56d1ac74f63a51d9514e36243b25b9dfecf3f81d679afba541d79bf02` |
| `Kryvex-Portable-0.9.5-hotfix.6-x64.exe` | 137,124,552 B | `28e52580f31a244e66ff00d6695d1ab0dd4c87d0c7597a85e77ab192225044b2` |

`gh-pages` was force-pushed from the same tag and the published worker names
`kryvex-web-0.9.5-hotfix.6-v1`; `index` answers HTTP 200 at
`https://xiondigital.net/Kryvex/`. Both installers are unsigned. The batch itself
removes the eight-module cap that killed a guest nobody closed and flushes page
storage with cookies on teardown, which is the open *Discord asks me to log in
again* report. Full record:
[RELEASE_0.9.5-hotfix.6.md](docs/RELEASE_0.9.5-hotfix.6.md).

## Released (2026-10-28, 0.9.5-hotfix.5)

The `v0.9.5-hotfix.5` tag ran the Release workflow to completion — both jobs
(`windows`, `web`) succeeded — and published a stable release, not a draft or a
prerelease, at 2026-10-28T14:49:36Z. Its digests were recorded late, so they are
backfilled here from the published assets.

| File | Size | SHA-256 |
| --- | --- | --- |
| `Kryvex-Setup-0.9.5-hotfix.5-x64.exe` | 137,369,529 B | `9b62213ba24b027e92f04fbf2042375c731cc19a5ae71b692bebede6b7168d74` |
| `Kryvex-Portable-0.9.5-hotfix.5-x64.exe` | 137,125,637 B | `20a6c3a3cab9152d50e8312e7ac18bd510972f23daa2ec81755c2cdda534ffa2` |

`gh-pages` was force-pushed from the same tag and the worker it published
(`ae28b8c`) names `kryvex-web-0.9.5-hotfix.5-v1`. Both installers are unsigned.
Full record: [RELEASE_0.9.5-hotfix.5.md](docs/RELEASE_0.9.5-hotfix.5.md).

## Released (2026-10-28, 0.9.5-hotfix.4)

The `v0.9.5-hotfix.4` tag ran the Release workflow to completion — both jobs
(`windows`, `web`) succeeded — and published a stable release, not a draft or a
prerelease, at 2026-10-28T11:13:55Z. `releases/latest` answers `v0.9.5-hotfix.4`.

| File | Size | SHA-256 |
| --- | --- | --- |
| `Kryvex-Setup-0.9.5-hotfix.4-x64.exe` | 137,362,872 B | `05a3910c14453623e256f7c121947951930def8ec2b1a021c77c3f74856676c9` |
| `Kryvex-Portable-0.9.5-hotfix.4-x64.exe` | 137,118,994 B | `cd57edec9073f68972ba1e487e850fd139fa1e8d419c493ab275a813b93ce4b5` |

`gh-pages` was force-pushed from the same tag and the published worker names
`kryvex-web-0.9.5-hotfix.4-v1`; `index` answers HTTP 200 at
`https://xiondigital.net/Kryvex/`. Both installers are unsigned. Full record:
[RELEASE_0.9.5-hotfix.4.md](docs/RELEASE_0.9.5-hotfix.4.md).

## Netplay, run against a real RetroArch (28 Oct 2026, after 0.9.5-hotfix.4)

**RetroArch was never installed here, so this was the first time the sidecar met
one.** A throwaway `RetroArch 1.22.2` build plus `fceumm` and a synthetic NES
image (an iNES header and `JMP $8000` — this repository ships no game) turned
`pnpm verify:netplay`'s assumptions into measurements, and four of them were
wrong.

- **The panel's log was always empty.** RetroArch is a GUI-subsystem program:
  given pipes *or* a file handle it writes nothing, and `--log-file` on its own
  still writes nothing. Only `-v --log-file=<path>` produces a log, which is now
  what the session runs with. Without it, a failed session was a window that
  never connected and said nothing.
- **A join always dialled 55435.** `parseJoinAddress` returned the port and
  `start()` threw it away. `10.0.0.4:55535` now dials 55535, and the session keeps
  `host:port` for the panel.
- **Kryvex was writing into the user's RetroArch configuration.** RetroArch
  saves the config it ran with, so a session left its netplay state in the
  user's `retroarch.cfg` — measured by reading the file afterwards. Each session
  now runs on `userData/retroarch/retroarch.cfg`, rewritten from the user's copy
  with the netplay and save-directory keys stripped, `config_save_on_exit` off,
  its own `saves/` and `states/`, no lobby announce, and NAT traversal only for
  the host.
- **The advertised address could be a virtual adapter.** `localAddress()` took
  the first non-loopback IPv4, which on a desktop is often a VPN or a Hyper-V
  switch. APIPA addresses are skipped and private LAN ranges are preferred.

**Measured.** Kryvex hosted and a second real RetroArch joined it, three runs,
with the guest logging `Connected to: "KryvexHost"`,
`You have joined as player 2 (ping: …)` and `Loaded the host's state at frame …`.
Kryvex joined a real host on a non-default port, once, and that host logged
`KryvexGuest has joined as player 2`.

**Not measured, and why there is no live harness in the repository:** every
session was two processes on this one desktop, so no frame crossed a network;
and repeat runs were inconsistent — a second session sometimes sat in netplay
without connecting, and two *raw* RetroArch instances behaved the same way. A
guest that dials before the host's socket exists never retries, which is the race
that made an earlier version of the harness pass about half the time. Shipping
that as a green check would have been a lie; the manual two-machine plan in
[NETPLAY.md](docs/NETPLAY.md) is what covers it.

`pnpm verify:netplay` (fake executable) passes again with the session config and
log checks, 13 unit tests cover the arguments and the isolation, typecheck is
clean and `pnpm test` passes **1040/1040 across 91 files**.

## Release batch (28 Oct 2026, 0.9.5-hotfix.4)

This batch is the one that closes the run the earlier sections describe: the
Vexium-1 flagship, netplay through RetroArch, the Flycast second engine behind
its gate, Nintendo 64, and the rooms pop-out that can be parked. It is cut as
**0.9.5-hotfix.4**.

**`0.9.5.1` was asked for and cannot exist.** `electron-builder` validates
`package.json`'s `version` as strict semver and refuses
`Invalid version: "0.9.5.1"` in `fixVersionField` before packaging starts, and
npm rejects the same string. The line's own `-hotfix.N` suffix is the mechanism
built for it: `compareVersions()` ranks `0.9.5-hotfix.4` above `0.9.5`, so an
installed 0.9.5 is offered this build. Recorded in [UPDATES.md](docs/UPDATES.md).

Built and captured on this machine: `pnpm package:win` produced
`release/Kryvex-Setup-0.9.5-hotfix.4-x64.exe` (137,362,603 B) and
`release/Kryvex-Portable-0.9.5-hotfix.4-x64.exe` (137,118,701 B), and
`node scripts/verify-self-update.cjs --no-app --wizard --archive --installer …
--version 0.9.5-hotfix.4` captured the four NSIS pages (exit 0, install page
24,368 ms) into `docs/media/releases/0.9.5-hotfix.4-wizard/`. `pnpm typecheck`
is clean for both projects and `pnpm test` passes **1038/1038 across 91 files**.
Full record: [RELEASE_0.9.5-hotfix.4.md](docs/RELEASE_0.9.5-hotfix.4.md).

Not measured, and stated as such in that record: no netplay session was played
(the harness supplies a fake `retroarch.exe`), no Dreamcast game was booted (no
BIOS or disc image), the 7 GiB flagship download did not run end to end through
the app, and the published installers' digests are recorded after the tag builds
them — the digests above belong to the locally built pair.

## Latest batch (27 Oct 2026, inside the 0.9.5 line)

The three built-in tools are in and verified end to end — Arcade (x535, the
xiondigital.net arcade in its own persistent partition), File Forge (x536,
images, PDFs, data and batch rename behind one file boundary) and Canvas (x537,
a vector sheet with undo, exports and a sticky-note handoff) — and all three can
be placed as workspace windows from *Add service*. `pnpm verify:inhouse` drives
29 checks against them.

On top of that, this batch changed the shell itself:

- the service options panel now closes on a press outside it;
- the world clock and the board clock each own their 12/24-hour switch;
- the clock's outline style is visible again (it stroked with `--fg`, a token no
  theme defines, so the transparent digits had nothing to draw);
- the centred clock sits a little right of its column, where the eye expects it;
- the calculator shows a caret only while it holds the keyboard;
- Rooms pops out into a window over the app and comes back with *Bring it back*;
- the Home view's four blocks are reorderable from the board's own controls;
- the product name is spelled correctly everywhere (it read "Kyvex Link"), and a
  phone that paired under the old `localStorage` keys keeps its pairing rather
  than being asked for a new code.

`pnpm verify:shell-batch` covers the shell changes with 23 checks and
`pnpm verify:link` the phone page and its name with 35. CI is green on the push
(run 40536740847: install, advisories, typecheck, the unit suite, the web build
and the one-time-code relay), and it now runs those three Electron harnesses too
— one desktop build, then `verify:inhouse`, `verify:shell-batch` and
`verify:link` — so their results no longer live only on this machine. The first
run of them (40550101369) found what a runner differs on: the caret check had
assumed the host allows motion, and a Windows runner asks for
`prefers-reduced-motion: reduce`, where the app correctly holds the caret still.
The check emulates both branches now, and run 40551244453 is green on all three.

The other twenty-three Electron harnesses followed into a five-batch matrix
(`browser`, `services`, `shell`, `rooms`, `tools`), each batch its own job so a
failure cannot skip the harnesses behind it. That matrix found two more checks
that were wrong rather than the app: an engine panel read before its IPC had
answered, and a popup fixture whose own six-second self-close fired inside the
placement read. Both are fixed, and run 40557385084 is green on every job. Sixteen
harnesses stay local with their reasons in `scripts/verify-batch.cjs`; two of those
are real findings waiting on a decision — `verify:layout` counts the element
marks' deliberate `::after` watermark as clipped UI, and `verify:home-tools`
asserts the installed app's version rather than the build under test. One repair went with it — the shell batch's slice
of `package.json` had dropped `pdf-lib` and the `verify:inhouse` script, and CI's
install step is what caught it on that commit, since a local typecheck cannot: the
package is installed here whatever the manifest says. Still open from the same
request: an Android companion app for Kryvex Link and the deeper File Forge
groups (audio conversion, PDF pages to images). See `docs/BACKLOG.md`.

The dragged crop region followed in the same 0.9.5 line, and the screen capture
card now offers **Whole target** (the default, unchanged) or **An area**. The area
is drawn on a frozen frame — the target is armed, one frame is grabbed, and the
picker shows that still — so the selection overlay cannot end up inside the
picture. A still copies the region out of the frozen frame; a recording is
cropped as it is written, by drawing the target's frames through a canvas the size
of the area and recording that, with the target's audio carried across. The drag
is read back in the frame's own pixels, so the region survives a resized window or
a different monitor scale, and an area the frame cannot hold is reported and
dropped rather than quietly trimmed. Two bugs surfaced on the way: the first
frozen frame waited on `requestVideoFrameCallback` for a detached `<video>` and so
stalled every capture for the full six-second cap, and the still path mistook
every successful crop for a stale area and forgot it immediately.
`pnpm verify:capture-window` grew the path and covers it with 37 checks, twice in
a row.

## Milestones

- [x] **M0: Environment & safety audit.** Verified storage, git, Node 24.19.0,
  gh auth as XiONDiGiTaL. `X:\REA` untouched.
- [x] **M1: Requirements and research.** Requirements and the shell decision
  are recorded in `docs/ENGINEERING_DECISIONS.md`.
- [x] **M2: Reproducible baseline.** pnpm 12.3.4 (local tool dir; corepack
  blocked by EPERM), install/typecheck/test run in the project checkout.
- [x] **M3: Identity & shell.** Periodic-table tile logo, small/tray/mono
  variants, `brand/BRAND.md`, `brand/tokens.json`, `brand/themes.json` (schema
  v3, 78 catalogue themes in eight families), PNG 16–512, 7-resolution
  `kryvex.ico`. App id `net.xiondigital.kryvex`.
- [x] **M4: Theming (core).** 81 themes applied at runtime from
  `brand/themes.json` and `src/plugins/` (78 catalogue + Donkey + XiØN +
  xiondigital.net), with
  reds and pinks in the spectrum band, flame-test elements, a 12-entry
  birthstone **gems** family and a 12-entry gradient **planets** family (the
  metal Mercury is now **Quicksilver** so the planet keeps the plain name), all
  arranged as a periodic table with symbols, families and palette strips; the
  **Special XiØN Edition** adds the blade mark, a near-black glass base and
  opt-in glow/liquid motion; a **Custom** theme
  is generated from five HSV/RGB pickers with derived line, raised and muted
  tones and automatic light/dark detection. Gradient, glass and mono theme
  flags drive chrome, sheen and type. Density, sidebar mode, status bar and
  start view persist. Theme Studio import/export of third-party theme files
  and a formal contrast audit remain.
- [x] **M5: Services as apps.** Registry with add/edit/remove/pin, validation,
  search and category filters, 27 presets across communication, work, AI,
  resources and media. A service frame is mounted once and kept alive; the
  partition is set before `src`; the guest reports a Chrome user agent. Native
  notifications are granted to service partitions only, unread counts come
  from the page title, auth popups share the service session, pop-unders are
  denied, and one service's session can be cleared without touching any other.
  Hibernation, a notification-per-service granularity and health checks remain.
- [x] **M6: Browser (core).** Tabs that reopen after a restart, back/forward/
  reload, address bar with host-or-search resolution, bookmarks bar and toggle,
  in-memory per-tab partitions, system-browser handoff, a persistent
  downloads/history/bookmarks library, find-in-page, page zoom, a persisted
  WebTorrent queue inside Downloads that returns paused after a restart, a
  download-location picker shared by downloads and new torrents, and an engine
  panel for hardware acceleration, smooth scrolling, JavaScript, images,
  WebGL, the PDF viewer, autoplay, hidden-page throttling, spellcheck, the
  preferred colour scheme and default zoom. A home button returns to a designed
  start page with live shield counters, a field guide, module/bookmark launch,
  and an RSS/Atom reader with OPML import; private tabs write no history and
  never enter the saved session; an options menu gathers tab, library, private
  and shield actions. Per-site zoom memory is Chromium's own map; it is
  reported read-only.
- [ ] **M7: Security (baseline shipped).** Sandboxed renderer, context
  isolation, a narrowed typed IPC bridge, hardened webviews, partition
  allowlist, http(s)-only navigation, an explicit per-origin mic/camera prompt
  with other permissions/devices denied, service-scoped notifications and auth
  popups, background pop-under denial, GPC, cross-origin
  referrer trimming, in-memory browser tab partitions, atomic capped state
  writes, sender checks on every IPC handler, HTTPS upgrades with a one-time
  HTTP fallback, tracking-parameter stripping, per-site canvas/WebGL/audio
  farbling and EasyList Cookie. Remaining: per-site privacy exceptions,
  persisted per-module scopes, Safe Browsing equivalent, `pnpm audit`,
  packaged-app integrity checks, renderer CSP, macOS/Linux validation.
- [ ] **M8: Testing (partial).** 444/444 unit tests, strict typecheck, build and
  twenty-four-capture pass; live Sohbet probe passed. Two-instance Rooms
  (`pnpm verify:rooms`) proves presence, chat and a 2560×1440 screen share
  between separate profiles. The new service-engine
  harness proves keep-alive, exact layout, restart persistence, notification
  scoping, an auth popup on the same cookie, unread badges, session clear and
  the browser user agent. Download-manager,
  default-browser, Web Store extension, loopback torrent (real peer transfer),
  torrent IPC/UI, real webview media-permission and privacy harnesses passed.
  Restart persistence, download history, the download-location row/reset
  action, torrent queue restore across a location change, the restored torrent
  row in the built UI, and find/zoom are automated through
  `pnpm verify:restart`, `pnpm verify:downloads`, `pnpm verify:location-ui`,
  `pnpm verify:torrents`, `pnpm verify:torrent-restore-ui` and
  `pnpm verify:browser`, `pnpm verify:chromium`, `pnpm verify:updater`,
  `pnpm verify:browser-start` and `pnpm verify:rooms`.
  Remaining: broader e2e UI
  coverage, backup/restore,  measured performance comparison (`docs/PERFORMANCE.md` still holds no
  numbers).
- [x] **M9: Packaging & CI.** The **0.6.0**, **0.7.0**, **0.8.0**, **0.8.1**, **0.8.2**, **0.8.3**,
  **0.8.4**, **0.8.5**, **0.8.6**, **0.8.7** and **0.8.8** Setup and Portable EXEs are built by GitHub Actions on their `v*` tags
  (**0.8.5**, **0.8.6**, **0.8.7** and **0.8.8** were also built and installed locally before their
  tags, and their published EXEs were re-downloaded and hash-verified
  afterwards); **0.8.9** (Vexium Core auto-start, the Vexium page status card,
  the one-time move off Ollama's default, Spotify and YouTube playlist import,
  the Google account-page sign-in fix, and the Home calculator and converter)
  was tagged on 2026-10-23 and published by the workflow as the stable
  [v0.8.9 release](https://github.com/XiONDiGiTaL/Kryvex/releases/tag/v0.8.9)
  (run `39979410726`, 2m44s). Its local build had already replaced the 0.8.8 copy
  at `C:\Kryvex`, which reported 0.8.9 and started Vexium Core on launch, and the
  tag was gated on the commit that carries its release record and installer
  wizard capture (`docs/RELEASE_0.8.9.md`,
  `docs/media/releases/0.8.9-wizard/`); both published EXEs were then
  re-downloaded and `sha256sum -c SHA256SUMS.txt` verifies both, each reporting
  `ProductVersion 0.8.9`. **0.9.0** (the Chromium sign-in identity, the `window.chrome`
  surface, one identity per Google site family, and a Google service signing in
  inside its own module)  was tagged on 2026-10-24 (run `40094955810`, success) and gated the same way, on
  `docs/RELEASE_0.9.0.md` and `docs/media/releases/0.9.0-wizard/`; the published
  Setup was then installed over the 0.8.9 copy at `C:\Kryvex`, reported 0.9.0,
  started Vexium Core, and its Gmail module read
  `mail.google.com/mail/u/0/#inbox` inside its own frame, and both published EXEs
  were re-downloaded with `sha256sum -c SHA256SUMS.txt` verifying both. The
  workflow checks the tag against `package.json`, runs typecheck and tests, runs
  `package:win`, writes `SHA256SUMS.txt` and publishes the release, and it now
  refuses a tag whose release record carries no installer wizard capture
  (`pnpm release:check`). CI also runs `pnpm build:web`, which checks the PWA
  manifest, service worker and install icons before a web build is handed to a
  phone. The 0.7.0
  unpacked build completes all twenty-seven capture routes, including Rooms, the
  theme gallery, the Chromium engine panel and the wallpaper panel. Remaining:
  code signing and an interactive-wizard pass.
- [x] **M10: Publication.** `XiONDiGiTaL/Kryvex` created, MIT licensed,
  secret-scanned, main pushed and verified remotely; 0.3.0 through 0.9.4 plus
  0.9.4-hotfix.1, 0.9.4-hotfix.2, 0.9.4-hotfix.3 and 0.9.5 published. Each
  release carries the Setup and Portable EXEs plus `SHA256SUMS.txt`, whose
  entries match
  the uploaded asset digests, so the in-app updater accepts it; the published
  pair of each of the last three was re-downloaded and re-hashed on this machine
  (`sha256sum -c SHA256SUMS.txt` reports OK). The installable PWA is published
  from the `gh-pages` branch of the same repository and serves
  `https://xiondigital.net/Kryvex/`, rebuilt by the tag job from 0.9.4 on
  (now worker cache `kryvex-web-0.9.5-v1`, footer **v0.9.5**).
- [ ] **M11: Final review.** README with real screenshots, banner,
  feature/security/limitation sections, honest testing docs and 0.3.0–0.9.0
  release records are in place. Outstanding: engineering report and
  a signed public release.

## Released (2026-10-27, 0.9.5)

`v0.9.5` was tagged on the commit that carries the record and its installer
wizard capture (`323f7d8`), and both jobs of the tag's Release workflow run
(`40568094601`) succeeded: **windows** built the pair and published the release,
and **web** rebuilt and force-pushed `gh-pages`. The published pair was then
re-downloaded here and re-hashed:

| File | Size | SHA-256 |
| --- | --- | --- |
| `Kryvex-Setup-0.9.5-x64.exe` | 137,338,043 B | `09489a5e53220cb7ecf2cedbd2a70ca760988b7b8af0a7fe418b47e309f09300` |
| `Kryvex-Portable-0.9.5-x64.exe` | 137,094,199 B | `83d8eaeb3723987b677670045471fb101e5b40dabf22f44e30fb6719e58abc28` |

`sha256sum -c SHA256SUMS.txt` reports **OK** for both, and each reports
`ProductVersion 0.9.5`, `FileVersion 0.9.5` and `ProductName Kryvex` — so the
published pair really is the 0.9.5 build rather than a stale upload. The release
page carries all three files the in-app updater looks for
([the release](https://github.com/XiONDiGiTaL/Kryvex/releases/tag/v0.9.5)), and
`v0.9.5` is what the latest-release endpoint now answers with. `gh-pages` moved
to `db4cac0` ("Publish Kryvex Web for 0.9.5", a forced update from `1595ffb`),
the Pages deployment that followed reports `built`, the live site serves the same
hashed chunk the branch carries (`assets/main-DpWihKeL.js`, 200 at 1.42 MB) and
its worker names `kryvex-web-0.9.5-v1`. Full record:
`docs/RELEASE_0.9.5.md`; capture:
`docs/media/releases/0.9.5-wizard/capture.md`.

The line stays at 0.9.5 for a while yet. What it carries over `0.9.4-hotfix.3`:

- **Startup switches.** Lexium's local Whisper engine can start with Kryvex and
  stop on quit (stored in the runtime's own config, read before the renderer
exists, with Lexium adopting the address it did not have to start), and Settings
  has **Start with Windows**, which writes and reads back the per-user `Run`
  entry. `scripts/verify-packaged-startup.cjs` proves both in the packaged build.
- **Installer artwork.** `scripts/installer-art.ps1` draws the finish-page panel
  (164×314) and the header banner (150×57) from the brand tokens, both wired
  through `nsis.installerSidebar` and `nsis.installerHeader`.

The web worker cache moved to `kryvex-web-0.9.5-v1`; if 0.9.5 is republished
without a version change, its trailing `-vN` is what moves.

## Released (2026-10-27, 0.9.4-hotfix.3)

`v0.9.4-hotfix.3` was tagged on the commit that carries the record and the
installer wizard capture (`eeb0a0e`), and both runs on it succeeded: **CI** on
`main` and the **Release** workflow (run `40433494364`), which built the pair and
published
[the release](https://github.com/XiONDiGiTaL/Kryvex/releases/tag/v0.9.4-hotfix.3).
Both artifacts were then re-downloaded and re-hashed here:

| File | Size | SHA-256 |
| --- | --- | --- |
| `Kryvex-Setup-0.9.4-hotfix.3-x64.exe` | 134,397,450 B | `5c016cf47d0c26934d8d7da6ecb04d70d9305f1eb08f89ed1d670109d3d3f16a` |
| `Kryvex-Portable-0.9.4-hotfix.3-x64.exe` | 134,160,199 B | `e43826b0d664325b0d249c8e2cfd8e9745f5732358f3dda7706c9e128e290ea6` |

`sha256sum -c SHA256SUMS.txt` reports **OK** for both, and the installer was run
locally during the capture: the per-user installation in `C:\Kryvex` now reports
0.9.4-hotfix.3. The same tag force-pushed `gh-pages`, the Pages deployment that
followed succeeded, and the published worker at
`https://xiondigital.net/Kryvex/sw.js` names
`kryvex-web-0.9.4-hotfix.3-v1`. Full record:
`docs/RELEASE_0.9.4-hotfix.3.md`.

## Added (2026-10-26, one-click Whisper for Lexium)

A Turkish voice note of a song came back from **Use this PC** as recognisable
English that was nowhere in the recording, because the in-box engine is a
dictation recogniser and not a Whisper model. The fix is not another warning: it
is the shortest possible path to a real speech model.

- Lexium's setup panel now opens on **Whisper on this machine**. One button,
  **Download and start**, fetches the pinned `whisper-server` build
  (`ggml-org/whisper.cpp` release `b5454`, 8,928,640 bytes,
  `6ba69e34…d816ccb`) and one pinned multilingual model (default `ggml-base.bin`,
  147,951,465 bytes, `60ed5bc3…5fba2efe`; `tiny` and `small` are also offered),
  verifies both against their SHA-256, unpacks the archive with the app's own
  hardened ZIP reader, starts the server on `127.0.0.1:8129` and points Lexium at
  it. Nothing is uploaded, nothing is bundled, and the same panel keeps the
  three manual server options for anyone who already runs one.
- New main-process modules: `electron/speech-catalogue.ts` (the pins),
  `electron/speech-runtime-rules.ts` (pure layout, validation, archive and argv
  rules), `electron/artifact-download.ts` (one verified download, reusing the
  host/redirect/hash policy in `model-rules.ts`),
  `electron/speech-runtime.ts` (install, start, stop, remove, cleanup around a
  child process). IPC is six narrow handlers, each validated with
  `isShellSender`; the renderer names a catalogue id and nothing else. The runtime
  imports no Electron, so it runs — and is tested — from a plain Node script.
- The panel names its own failures (unreachable, disk space, checksum, archive,
  server) and can show the server's last output lines. Downloads are cancellable,
  a model in use cannot be deleted, a removed model cannot be started, and the
  partial, archive and staging files are removed on both success and failure.
- Copy was written for es/de/fr/tr in `src/lib/i18n-speech.ts` and `i18n-tr.ts`,
  and the i18n ratchet stayed green (every new string translated in all three
  required locales, Turkish backlog unchanged).
- Verified: `pnpm verify:speech` — **PASS** on the real network and CPU (pinned
  download verified, the model on disk re-hashed against the pin, a synthesised
  phrase transcribed through the renderer's proxy with timed segments, `auto`
  and `tr` accepted, listener gone after stop, model removed, restart refused).
  `pnpm verify:speech-bridge` — **PASS** driving the built app: bridge exposed,
  catalogue intact, an id outside it refused, the card rendered with its button,
  and opening the panel installing nothing. Also green: `pnpm typecheck`,
  `pnpm test` (913 tests), `pnpm audit:i18n`. Documented in `docs/LEXIUM.md`,
  `docs/ATTRIBUTION.md` (whisper.cpp and Whisper are MIT and are not
  redistributed) and `docs/TESTING.md` (including what is *not* covered).
- Not covered: the button is not clicked inside the UI harness (that would
  download 148 MB as a side effect of a UI test) and no platform other than
  Windows x64 was run; both are recorded in `docs/TESTING.md`.

## Fixed (2026-10-24, services stay alive when you look away)

Two testers reported the same class of bug in different services: switching to
another tab closed the emulator, discarded a Disk pulse scan and dropped a room.
Each screen had grown its own answer.

`src/lib/lifecycle.ts` is now the shared model — `active`, `background`,
`paused`, `stopped` — with five policies (keep running, keep muted, pause on
leave, pause when idle, stop when leaving), a global default and per-service
overrides. `src/components/ServiceLifecycle.tsx` keeps a visited view mounted
and parks it at zero opacity instead of unmounting it, because a display-none
frame is a hidden page and Chromium throttles it. Each service declares what it
can do; the resolver reports the closest safe behaviour when a request cannot be
honoured, so Disk pulse says it cannot suspend rather than pretending, and Rooms
stays connected instead of dropping the call.

The emulator's save model was rebuilt on the same pass. Its sandbox is what
keeps the third-party core away from the bridge, and it also meant EmulatorJS's
"save to browser" wrote into a shim that discarded everything: the left-hand
Save State button downloaded a file, and Load State could never find it.
`EJS_onSaveState`/`EJS_onLoadState` now hand the bytes to the shell, and
`src/lib/emulator-saves.ts` keeps them in IndexedDB — quick slot, named states
with captured frames, twelve per cartridge, in-game `.srm` files kept
separately, an optional save folder chosen once through the File System Access
API, and explicit export/import. No save path touches Downloads unless the user
asks to export.

Settings gains **Service lifecycle** (default, idle interval, per-service row
with a live "Now: …" line), translated in all four locales. Details and the
capability table are in `docs/LIFECYCLE.md`.

Still open from the same report: emulator netplay, the emulator HUD's theming
pass, Lexium MP3 diagnostics, YouTube sizing, Spotify playlist import, room
message history, Yandex and the calculator widget.

## Fixed (2026-10-24, a service signs in inside its own module)

With the browser check passed, a real Gmail sign-in went through — mobile
verification included — but it happened in its own window, and that window ended
up showing the inbox while the Gmail module behind it still showed the
signed-out page. The module never reloaded, and the user's session existed
somewhere they were not looking.

`electron/service-signin.ts` (new) handles both halves:

- a Google product page that opens Google's account pages now navigates the
  module's own frame (`signsInWithin`), because the sign-in is cookie-based and
  needs no `window.opener`;
- a service popup that reaches the opener's own site closes and its page loads in
  the module (`returnsToOpener`), and a popup that visited a sign-in host
  refreshes the module when it closes.

Third-party "Sign in with Google" is untouched: those flows answer through the
opener and keep their real popup. Wired in the window-open handler and the
`did-create-window` hook of `electron/main.ts`; rules covered by
`tests/service-signin.test.ts`.

Verified in the built app with a disposable profile and a seeded Gmail module:
the guest sits at `accounts.google.com/v3/signin/identifier?…
flowName=GlifWebSignIn`, the identifier input renders inside
`.service-frame.is-active webview`, and no stray window exists. Not run: a
completed in-frame sign-in (it needs the account's phone verification), a
YouTube module sign-in, or the popup-fold path end to end.

## Fixed (2026-10-24, one identity per Google site family)

0.8.9 fixed Google's *account* pages and left the products alone, so a Gmail
sign-in claimed Chrome on `mail.google.com`, reported Kryvex on
`accounts.google.com`, and claimed Chrome again on the way back. Google's
post-password risk check sits across that round trip: a browser that changes
product between the password and the return is easy to read as a different
browser than the one that authenticated. A second, smaller gap: the shield
processed every request on the session with no exemption for the account hosts,
so a list rule catching one of Google's own scripts could fail a sign-in with no
message.

`isGoogleSite` (`electron/sign-in-hosts.ts`) now answers for the whole family —
`google.com` and its country domains, `youtube.com`, `youtu.be` and Google's
CDNs — and `hardening.ts`, `identity.ts` and the identity preload all ask that
one question, so every hop of a sign-in carries the same agent.
`web-privacy.ts` hands requests to `accounts.google.*`, `myaccount.google.*` and
`accounts.youtube.com` straight through; HTTPS upgrade and tracking-parameter
stripping still apply. The IPC gate the preload asks was renamed
`kryvex:identity:chrome` to match what it now decides.

The identity itself was then measured instead of guessed: five variants, one
partition each, one throwaway identifier submitted per variant. The Chrome claim
and a plain Chromium agent were both refused while they were missing the
`window.chrome` surface, and both were accepted — with Google's *full*
`GlifWebSignIn` flow instead of the reduced `WebLiteSignIn` one — once
`chrome.app`, `chrome.csi` and `chrome.loadTimes` existed. Electron ships an
empty `chrome` object, and that is what Google reads as an embedded view.

So Google hosts now report the bare Chromium agent (`chromiumUserAgent` strips
the `Kryvex/…` and `Electron/…` tokens; nothing claims to be Google Chrome),
with Chromium's own brand list on the wire (`withChromiumClientHints`), while the
preload installs the `chrome` surface and `navigator.webdriver === false` in
every guest. No `userAgentData` patch on Google, where the engine's own brands
already agree.

`scripts/verify-google-signin.cjs` (`npm run verify:google`) is the release
check. Against the live site on 2026-10-24: `/v3/signin/identifier?…
flowName=GlifWebSignIn` loaded (not `/v3/signin/rejected`), the agent was
`Chrome/152.0.7977.167 Safari/537.36` with no shell token, `userAgentData` was
`Not?A_Brand / Chromium`, `chrome.app/csi/loadTimes` were callable, `webdriver`
was false, the identifier was accepted, and every hop of the `mail.google.com` →
`accounts.google.com` → `workspace.google.com` return leg kept the same agent.
10/10. Also: `npm run typecheck` exit 0, `npm test` 591/591,
`npm run verify:identity` PASS. Not run: a real account sign-in or a captcha.

## Fixed (2026-10-23, Google sign-in browser check) — superseded above

Google's account pages refuse a browser that claims to be Chrome from an engine
they can tell is not Chrome: the identifier step lands on
`/v3/signin/rejected` with "This browser or app may not be secure". The refusal
was reproduced without credentials and bisected in a real guest (fresh profile,
`persist:svc-*` partition, trusted key events through
`webContents.sendInputEvent`):

- a Chrome user agent, with or without client hints and the identity preload,
  was refused every time;
- the application's own agent (`Kryvex/... Electron/44.9.3`) reached Google's
  account step: a captcha, then "Couldn't find this account" for the fake
  identifier.

Kryvex now stands aside on `accounts.google.*`, `myaccount.google.*` and
`accounts.youtube.com`: requests carry the application's own user agent with no
`Sec-CH-UA` hints, the guest switches its agent per navigation
(`electron/identity.ts`), and neither the identity preload nor the fingerprint
farbling is installed there. Every other page keeps the Chrome identity.

Checks: `npm run typecheck` exit 0; `npm test` exit 0, **571/571** in 57 files
(adds `tests/sign-in-hosts.test.ts` and two `withApplicationUserAgent` cases);
`npm run build` exit 0; `npm run verify:identity` PASS with the new shape
assertions; an end-to-end guest reached the account step. Not run: a real
account sign-in, a captcha solve, or another provider.

## Fixed (2026-10-21, error dialog on close)

- **Reported:** closing the installed build showed **“A JavaScript error occurred
  in the main process, TypeError: Object has been destroyed”**, at
  `dist-electron/party.js` inside a `BrowserWindow` `closed` listener.
- **Cause:** `partyAttachWindow` compared `shell === win.webContents` inside the
  `closed` handler. The window is already destroyed by then, so that getter
  throws and the exception becomes Electron's blocking dialog. A standalone
  probe with a real `BrowserWindow` reproduced the throw from both `win.close()`
  and `app.quit()`; instrumenting the handler in the app logged the same message.
- **Fix:** capture `webContents` at attach time and compare against that
  reference, so the handler reads nothing off the closed window.
- **Guard:** `node scripts/verify-party-close.cjs` (`pnpm verify:party-close`)
  fails against the old handler with `Object has been destroyed` and passes
  against the new one, checked in both directions.
- **Shipped:** 0.8.1 was tagged at `374f25e`, the Release workflow passed, and
  the published `Kryvex-Setup-0.8.1-x64.exe` (120,286,681 B,
  `880b1804…634f`) and `Kryvex-Portable-0.8.1-x64.exe` (120,049,554 B,
  `df96bf96…b93e`) match `SHA256SUMS.txt` and report `ProductVersion 0.8.1`.
  The downloaded Portable build's extracted `resources/app.asar` contains
  `shell === attached` and no `shell === win.webContents`, and closing it exited
  with code 0 and no exception text.

## Fixed (2026-10-21, window lifecycle audit)

- Electron's semantics were measured before changing anything: inside a
  `closed` handler `win.isDestroyed()` and `win.id` still answer, while
  `win.webContents`, `win.getTitle()`, `win.isVisible()` and
  `contents.getURL()` throw `Object has been destroyed`.
- Fixed: `main.ts` (IPC sender check reads a captured `shellContents`),
  `permissions.ts` (shell contents captured at attach; `isShellCapture` and
  `send` no longer read `window.webContents`), `party.ts` (display handler checks
  the shell is alive before `mainFrame`, `listSources` asks `isDestroyed()` before
  `getType()`), and the folder pickers in `extensions.ts`, `torrents.ts` and
  `storage.ts` now require a live parent window.
- New `electron/lifecycle.ts` (`isAliveWindow`, `isAliveContents`) is pure and
  unit-tested; `scripts/audit-lifecycle.cjs` (`pnpm audit:lifecycle`) scans
  close/destroy handlers, and `tests/lifecycle.test.ts` runs it against both the
  tree and a fixture holding the old crashing line.
- Evidence: `npm run typecheck` exit 0; `npx vitest run` **268/268** in 28 files;
  `verify:party-close`, `verify:updater`, `verify:service-engine` and
  `verify:rooms` (screen share 2560×1440) all PASS; `audit:i18n` clean.
- **Folder pickers checked directly:** the new `pnpm verify:guards` drives the
  compiled download, extension and torrent pickers with a window that throws on
  every property except `isDestroyed()` and an Electron stub that counts dialog
  requests. It passes on this tree and fails with `1 call(s)` / “Selection
  cancelled” when the compiled download-picker guard is removed.
- **Shipped:** 0.8.2 was tagged at `31cfe5d`; the Release workflow (run
  39559900423) passed and published `Kryvex-Setup-0.8.2-x64.exe` (120,287,904 B,
  `41a009f8…e036`) and `Kryvex-Portable-0.8.2-x64.exe` (120,050,696 B,
  `5dca57aa…68b6`), whose downloaded copies match `SHA256SUMS.txt` and report
  `ProductVersion 0.8.2`. The Portable build's extracted `app.asar` contains
  `isAliveWindow` in the three picker modules, `shellContents` in
  `isShellSender` and `isAliveContents` in `permissions.js`, and no
  `shell === win.webContents`. Launched against a disposable profile it opened
  the shell, wrote its profile and closed with no process or dialog left behind.

## Added (2026-10-21, in-app popup tabs)

- A browser tab's `window.open` now becomes a popup tab instead of a hand-off to
  the system browser, so a sign-in window keeps `window.opener` and the session
  and hands its result back to the page that opened it.
- Measured constraint first: Electron refuses `new WebContentsView({ webContents })`
  with “options.webContents is already attached to a window”, and moving the page
  between contents is what would drop the opener. The popup therefore stays a
  real window (frameless, taskbar-hidden, parented to the shell) and
  `electron/popup-tabs.ts` places it over the browser canvas while the tab strip
  mirrors it.
- `electron/popup-rules.ts` holds the pure policy: browser tabs and popups they
  spawn qualify, service partitions keep their child window, `background-tab`
  pop-unders and non-http(s) URLs are refused, and placement clamps the reported
  canvas to the content area. `tests/popup-rules.test.ts` covers 19 cases.
- Browser webviews gained `allowpopups`; without it Electron refuses the popup
  before the main-process policy is consulted, which the harness caught first.
- Evidence: `npm run typecheck` exit 0; `npx vitest run` **287/287** in 29 files;
  `npm run build` exit 0; `audit:lifecycle` clean over 40 files; `audit:i18n`
  clean; `verify:popups` PASS with a popup tab titled by its page, `kx-popup-ok`
  received by the opener, **0 px** drift between the popup client rectangle and
  the canvas, hide/show on tab switch, and a clean return to the opener on close.
- **Shipped:** 0.8.3 was tagged at `fc64024`; the Release workflow (run
  39582848868) passed and published `Kryvex-Setup-0.8.3-x64.exe` (120,292,667 B,
  `ed91ad07…8787`) and `Kryvex-Portable-0.8.3-x64.exe` (120,055,522 B,
  `850fe2c6…8ec4`), whose downloaded copies match `SHA256SUMS.txt` and report
  `ProductVersion 0.8.3`. The Portable build's extracted `app.asar` carries
  `popup-tabs.js` and `popup-rules.js` and registers every `kryvex:popups:*`
  channel.
- **Update path checked end to end:** the installed 0.8.2 at `C:\Kryvex` showed
  `Kryvex 0.8.3 is available.` after **Check for updates**, downloaded a file
  hashing to the published digest, reported `Kryvex 0.8.3 is ready to install.`
  after verification, exited with code 0 on **Install and restart**, and left
  `Kryvex.exe` at `ProductVersion 0.8.3.0`. Relaunched, Settings → Updates read
  `v0.8.3 · BUILD INSTALLED` with a green **UP TO DATE** verdict.

## Added (2026-10-21, repeatable self-update check)

- The release checks had been one-off drivers per release, and the installer
  wizard was never captured: NSIS draws its pages as native controls, so a CDP
  screenshot of the shell cannot include them. `scripts/verify-self-update.cjs`
  (`pnpm verify:self-update`) and `scripts/verify-wizard.ps1` make the whole
  chain repeatable: installed binary from `InstallLocation`, isolated profile,
  the real Updates panel, the downloaded installer's hash against the live
  `SHA256SUMS.txt`, the hand-off to the installer, every wizard page as text and
  a PNG, the installer's exit code, and the version afterwards.
- Three corrections came from running it rather than reasoning about it: `Enter`
  never advanced the wizard because focus sat on a radio button, so the forward
  button is now clicked through `WM_COMMAND`; the same command posted to the
  disabled **Next >** on the install page skipped the file copy entirely, so the
  script checks `IsWindowEnabled`; and NSIS restores the archive timestamps of
  copied files, so an unchanged `Kryvex.exe` mtime is not evidence of a skipped
  install and progress is judged from the wizard instead.
- The capture is part of the cut, not an afterthought: `pnpm release:wizard`
  archives it under `docs/media/releases/<version>-wizard/`, `pnpm release:check`
  refuses a record without it, and the release workflow runs that check before
  building. 0.8.3's capture is committed there retroactively, and its record
  says plainly that it is a same-version reinstall.
- Evidence on this machine (installed 0.8.3, latest 0.8.3): the live check
  reported `current`; the wizard capture recorded 4 pages with a PNG each
  (`Choose Installation Options → Choose Install Location → Installing →
  Completing Kryvex Setup`), the install page ran 20,560 ms, the installer exited
  0, and the attach path against a detached installer recorded 5 pages and exit
  0. Details and the limits of the run are in `docs/TESTING.md`.

## Verified evidence (2026-10-21, published 0.8.0 artifacts)

- The `v0.8.0` tag was pushed at `be02c4d`; the tag-triggered Release workflow
  (run 39523097023) passed every step: tag/version check, install, typecheck,
  tests, `package:win`, checksums and publish, and published the release
  without a draft.
- The published assets report `Kryvex-Setup-0.8.0-x64.exe` at 120,286,633 bytes
  and `Kryvex-Portable-0.8.0-x64.exe` at 120,049,414 bytes. Downloaded copies
  hash to `352fb5c8…33b3` and `d62b44bc…f5ff`, byte-identical to the digests
  GitHub reports and to both lines of the published `SHA256SUMS.txt`, which is
  what the updater verifies before offering an install.
- Both EXEs report `ProductVersion 0.8.0`, `FileVersion 0.8.0`, company `XiØN`.
- **The live feed is accepted by the app's own rules.** Fetching
  `api.github.com/repos/XiONDiGiTaL/Kryvex/releases/latest` and running the
  compiled `update-rules` over it yields release `0.8.0`, a trusted Setup URL, a
  Portable asset and matching checksum entries; the comparison returns
  `available` for a 0.7.0 build and `current` for both 0.8.0 and 0.8.1.
- **The published Portable build passes end to end.** Launched from the
  downloaded EXE in a disposable profile with no feed override: it reported
  `mode: portable`, `currentVersion 0.8.0`, and the live check returned
  `phase: current`; Settings → Updates rendered `v0.8.0 · BUILD PORTABLE`,
  `Kryvex 0.8.0 is the latest release.` and `UP TO DATE` with an SVG check,
  `.update-status.is-current` and `rgb(74, 222, 128)`: equal to the probe
  painted with `var(--success)`. Clicking **Check for updates** raised the
  `toast toast-success` reading `Kryvex 0.8.0 is up to date.`
- The same build exposes the model runner at Settings → Vexium: `RUN A MODEL
  FILE`, state `IDLE`, the empty-model copy, and Choose model… / Get models /
  Download llama.cpp / Find runtime… / Start server. Get models and Download
  llama.cpp only open external pages; nothing is fetched by Kryvex.
- Its renderer user agent is `Chrome/152.0.0.0` with no Electron token, so the
  identity change is present in the shipped binary rather than only in source.
- **Limit:** the installed 0.7.x build on this machine was left running and was
  not driven through the in-app install; the upgrade path is proven by the live
  feed comparison (`available` for 0.7.0) and the workflow's artifacts, not by a
  completed self-update.

## Verified evidence (2026-10-20, layout clipping)

- `pnpm typecheck` → exit 0 for renderer and main.
- `pnpm test` → exit 0, **219/219** in 24 files, including
  `tests/window-rules.test.ts`: 1440p, 1366×768, a 150%-scaled 1366×768 work
  area, the 900×520 floor and a custom margin.
- `pnpm build` → exit 0.
- **`node scripts/verify-layout.cjs` → PASS.** No element clips its own content
  and neither the document nor `.app-main` overflows horizontally across ten
  window sizes (2560×1400 down to 900×520) and six views, and the first-run
  sheet fits with a reachable footer at four sizes.
- **`node scripts/verify-theme-gallery.cjs` → PASS**, now asserting that every
  theme preview shows its full mock content.
- **Fixed:** the gallery mocks were clipped by 46 px (fixed frame, stacked
  cards); the large preview clipped by 12 px at 860 px wide (media override);
  the first-run sheet pushed its footer out of reach at 900×600. The initial
  window now fits the display work area instead of assuming 1440×900, and the
  minimum window dropped from 1040×680 to the verified 900×520.

## Verified evidence (2026-10-20, theme gallery)

- `pnpm typecheck` → exit 0 for renderer and main.
- `pnpm test` → exit 0, **214/214** in 23 files. `tests/theme-gallery.test.ts`
  covers family grouping and order, hero selection with fallback, active-family
  resolution, and the upgrade rule that a state file without
  `themeGallerySeen` counts as already seen.
- `pnpm build` → exit 0.
- **`node scripts/verify-theme-gallery.cjs` → PASS.** Fresh profile opened the
  first-run sheet with eight family cards; previewing GEMS showed Sapphire
  without changing the active theme; the Ruby chip applied it and closed the
  sheet; a reload kept both the theme and the dismissal; Settings still
  rendered all 81 periodic tiles with the gallery below them.
- **Bug found and fixed during the build:** the first CSS insertion truncated
  `.theme-gallery-sheet` mid-declaration, which made lightningcss reject the
  following `@keyframes` block. The block was completed and the sheet, head,
  lede, footer and narrow-window rules now compile.

## Verified evidence (2026-10-20, Rooms)

- `pnpm typecheck` → exit 0 for renderer and main.
- `pnpm test` → exit 0, **206/206** in 22 files, including
  `tests/party-rules.test.ts`: id generation and validation, invite parsing,
  display-name and chat limits, and presence reduction.
- `pnpm build` → exit 0.
- **`node scripts/verify-rooms.cjs` → PASS** on Windows, Electron 44.2.0, with
  two isolated profiles and the default three public WebTorrent trackers.
  Instance A created a room through the button (26-char code), listed the
  fixture service as a shareable Kryvex app, and B joined through the invite
  hash; both presence lists reached two entries, a chat line typed in A arrived
  in B, and A's screen pick produced a video tile in B decoding 2560×1440.
- **Bug found and fixed:** the hardened permission policy refused `media` for
  the shell, so `getDisplayMedia` never reached the capture broker. The shell
  now receives `media` only while `partyHasPendingPick()` holds an armed,
  unexpired source choice; unarmed requests are still denied and a webview can
  never arm one.

## Verified evidence (2026-10-20, Chromium engine settings)

- `pnpm typecheck` → exit 0 for renderer and main.
- `pnpm test` → exit 0, **187/187** in 21 files. `tests/chromium.test.ts` covers
  the shared profile contract: defaults, unknown/wrong-typed field rejection,
  zoom snapping to the browser's steps, state-file reading, the
  web-preference mapping, launch switches, renderer/main parity for defaults
  and zoom steps, and save-time repair of a tampered profile.
- `pnpm build` → exit 0; `dist-electron/chromium.js` and `chromium-rules.js`
  emitted alongside the existing main-process modules.
- **`pnpm verify:chromium` → PASS.** A disposable profile seeded with every
  field at a non-default value launched Chromium 152.0.7977.76 with
  `accelerated: false`, `gpu_compositing: disabled_software`,
  `--disable-smooth-scrolling`, and a service guest whose recorded preferences
  matched the seed exactly (JavaScript, images, WebGL, PDF, spellcheck and
  autoplay off, zoom 1.25). Its inline script never ran. Switching JavaScript,
  images and autoplay on, the colour scheme to light and zoom to 100% in the
  panel, then using **Rebuild open pages**, produced a guest with the new
  preferences: scripts ran, the image loaded, `prefers-color-scheme: light` was
  true, the silent `<audio>` element reported `played`, and a fresh-origin
  browser tab attached the default zoom `1`.
- **Limits:** launch switches were proven by the switch list for one launch, not
  by restarting twice; PDF rendering, spellcheck suggestions and hidden-page
  throttling were verified as attached preferences rather than by inspecting
  output or CPU; per-origin zoom memory means a rebuilt page on an already
  zoomed site keeps its level, which the panel copy states.
- `pnpm capture` → exit 0; twenty-five 1440×900 PNGs from the running app,
  including the new `screenshots/settings-chromium.png`.

## Verified evidence (2026-10-20, Vexium assistant)

- `pnpm test` → exit 0, 172/172 passed, including `tests/assistant.test.ts`:
  the loopback address rule (and parity between the renderer copy and the
  main-process gate), message sanitizing limits, SSE delta parsing, model-list
  parsing and assistant settings defaults.
- `pnpm typecheck` → exit 0 for renderer and main.
- **Stand-in runtime harness.** A local HTTP server speaking the same
  OpenAI-compatible API as Ollama/LM Studio (`/v1/models`,
  `/v1/chat/completions` with `stream: true`) was started on
  `127.0.0.1:11434`; the built app probed it, listed `llama3.2` and `qwen3`,
  streamed a 22-delta reply into the view and sent
  `{ model: 'llama3.2', messages, stream: true }`. `assistantProbe` refused
  `http://192.168.1.9:11434` and `https://127.0.0.1:11434` with
  `invalid-url`.
- **Limit:** no real Ollama or LM Studio install was present on this machine,
  so model quality, latency and long-context behaviour were not measured. The
  screenshots in `screenshots/assistant.png` and
  `screenshots/settings-assistant.png` were taken against that stand-in.

## Verified evidence (2026-10-20, browser identity and translations)

- `pnpm typecheck` → exit 0; `pnpm test` → exit 0, **258/258** in 27 files.
- `pnpm verify:identity` → **PASS**: a real guest reported
  `Google Chrome / Chromium / Not(A:Brand`, platform `Windows`, a full version
  list through `getHighEntropyValues`, and `Sec-CH-UA` headers on the wire with
  no Electron token. Fingerprint farbling was provably active (2 of 256 pixels
  perturbed) while `Function.prototype.toString` still reported native code for
  every wrapper: a closure that previously leaked its JavaScript source.
- **Google sign-in probe (not a pass/fail).** With that identity, a guest
  navigated to `accounts.google.com/ServiceLogin` and Google served the sign-in
  form (`input[type=email]` present, no refusal card). A full sign-in was not
  attempted: that needs real credentials, and the refusal some users hit appears
  at a later step or on a stale stored session.
- Translations: the shield filter editor, model-file runner and sign-in notice
  are localized in es/de/fr through `src/lib/i18n-extras.ts`; `tests/i18n.test.ts`
  covers one key per feature per language and the English fallback.
- **Limits:** no Google account was signed in, so a completed sign-in inside a
  module is still unverified; Google can change this gate at any time.

## Fixed (2026-10-20, service sessions across restarts)

- `verify-service-engine` failed at HEAD, not at the new code: the window closed,
  the app quit with code 0, and the service partition still came back signed out
  on relaunch. Inspecting `.tmp-service-engine-profile/Kryvex/Partitions/
  svc-s-verify/Network/Cookies` after that quit showed no cookie row at all, so
  Chromium was never writing the store: a session cookie set minutes before a
  quit is exactly the case a real sign-in hits.
- Fix: `serviceSessions.flush()` flushes the default session and every tracked
  `persist:svc-*` partition's cookie store; `before-quit` defers the quit until
  that finishes, capped at 1.5 s so a wedged store cannot trap the app.
- Evidence: `node scripts/verify-service-engine.cjs` → **PASS**, including
  `cookie after restart: "kx=session-ok"` and the per-service clear; `npm run
  typecheck` exit 0; `npx vitest run` 260/260 in 27 files.
- Renderer copy audit: `scripts/audit-i18n.cjs` (`npm run audit:i18n`) scans JSX
  text and human-facing attributes for strings that bypass `t()`. It found one
  pair of untranslated `aria-label`s on the developer credit links (now
  `{name} on GitHub` in es/de/fr); the edition marks are brand names and stay as
  written. `tests/i18n.test.ts` runs the audit so a hardcoded sentence fails CI.

## Verified evidence (2026-10-20, up-to-date verdict)

- `npm run typecheck` → exit 0; `npx vitest run` → exit 0, **261/261** in 27
  files; `npm run build` → exit 0.
- `node scripts/verify-updater.cjs` → **PASS**. The harness gained a feed that
  serves the running version: the status became `current`, the panel rendered
  `.update-verdict` with the text `UP TO DATE`, an SVG check, and
  `.update-status.is-current`, and the verdict's computed colour equalled a
  probe painted with `var(--success)` (`rgb(74, 222, 128)` in Kryvex Dark)
  rather than a hardcoded hex.
- `npx electron scripts/verify-local-model.cjs` → **PASS**: `.gguf` accepted,
  non-GGUF refused, stand-in runtime started on loopback, `/v1/models`
  reported it, a reply streamed, `stop()` ended the process.
- **Limit:** the toast raised by a manual check was exercised through the code
  path and types, not by clicking it in a packaged build; the panel screenshot
  came from the source checkout (`BUILD SOURCE`).

## Verified evidence (2026-10-20, shield filters and local model)

- `pnpm test` → exit 0, **255/255** in 27 files, including
  `tests/shield-rules.test.ts`, `tests/local-model-rules.test.ts` and
  `tests/signin.test.ts`.
- `pnpm typecheck` → exit 0; `pnpm build` → exit 0.
- `pnpm verify:shield-filters` → **PASS** against the real engine: 122,097
  network filters downloaded, a custom list compiled from the cached copy
  without the network, the scriptlet gate held back exactly one rule while
  trust was off, a custom cosmetic rule hid an element inside a live
  `<webview>`, a custom scriptlet ran in the page's main world, a custom
  network rule blocked the request before the test server saw it, the YouTube
  bundle produced scriptlets for youtube.com only, and clearing the editor
  rebuilt the engine.
- `pnpm verify:model` → **PASS**: a placeholder `.gguf` plus
  `scripts/fake-llama-server.mjs`; a non-GGUF path was refused, the runtime
  started on loopback, `/v1/models` reported the file name, a streamed chat
  reply arrived, and `stop()` ended the process.
- Capture of the two new panels (`settings-my-filters`, `settings-local-model`)
  from the running app confirmed the layout and live shield state.
- **Limits:** no real GGUF or GPU was available, so inference speed was not
  measured; no Discord session was signed in, so the parked-heartbeat change
  is verified only as configuration (guest throttling off) rather than by
  watching a gateway stay connected; Google's sign-in refusal was not waived:
  Kryvex detects and explains it.

## Verified evidence (2026-10-20, service engine)

- `pnpm typecheck` → exit 0.
- `pnpm test` → exit 0, **151/151** in 18 files.
- `pnpm build` → exit 0; 533.68 kB JS (159.67 kB gzip), 61.77 kB CSS.
- `pnpm capture` → exit 0; all twenty-four routes from the running app, including
  `settings-custom` (the Custom colour studio, opened by clicking the tile).
- `pnpm verify:updater` → **PASS**; an available update was detected from a
  loopback feed, a wrong SHA-256 was rejected as `checksum-failed`, the corrected
  download reached `ready` with the Install action, and a source-mode build
  reported the release without offering an install.
- Packaged capture → exit 0; `release/win-unpacked/Kryvex.exe` (version 0.6.0,
  `NotSigned`) completed all twenty-four routes in a disposable profile.
- XiØN theme probe → pass; the built app applied `data-theme="special-xion"`,
  the progress fill reported the `xion-liquid` gradient animation (2.8s, accent
  blue → soft blue → ink), the blade mark reported `xion-glow`, and the plugin
  card kept its own `#33B5E5` mark colour while the rest of the UI inherited the
  theme accent.
- `node scripts/verify-service-engine.cjs` → **PASS**. One fixture service in an
  isolated profile stayed mounted with the same `window.__marker` and cookie
  across a switch to Services; its timer advanced from 1 to 16 ticks while
  hidden; the partition kept its cookie after a full relaunch; the guest gained
  notification permission while a browser tab was denied; an auth popup shared
  the service cookie; `(7) Fixture` produced 7 in the toolbar, 7 on the sidebar
  pin and `(7) Kryvex`; the toolbar lock button cleared the session to an empty
  cookie; the guest reported a Chrome UA with no Electron token; and the stage
  measured 1192×824 with a 1192×770 guest, `overflow: hidden`.
- Real Discord/WhatsApp/Telegram sign-in was not performed; server-side token
  invalidation cannot be overridden by a client.

## Verified evidence (2026-10-19)

- `pnpm typecheck` → exit 0 (renderer and main, strict TypeScript).
- `pnpm test` → exit 0, 110/110 passed.
- `pnpm build` → exit 0; `dist/assets/index-*.js` 468.11 kB,
  `index-*.css` 54.02 kB; `dist-electron/` main + preload emitted.
- `pnpm capture` → exit 0; seventeen 1440×900 PNGs regenerated from the
  running Electron window in a disposable profile (`home`, `help`, `services`,
  `add-service`, `service`, `browser`, `browser-downloads`, `browser-history`,
  `settings`, `settings-data`, `settings-shield`, `settings-browser`,
  `settings-wallpaper`, `settings-about`, `donkey-theme`, `command-palette`,
  `light-theme`).
- `pnpm verify:restart` → pass; theme, start view and an open tab survived a
  real close/relaunch, including a change made immediately before close. A URL
  passed on the command line opened beside the restored tab.
- `pnpm verify:downloads` → pass; a completed download was written under a
  chosen folder, the location was changed again, the record reloaded in a
  fresh manager, deleted with its file, and stayed gone after another reload.
  The location reset back to Downloads and the torrent root followed it.
- `pnpm verify:torrents` → pass; a real `.torrent` and magnet were persisted
  across a download-location change, restored as two paused rows in a fresh
  manager with no WebTorrent client, hydrated on Resume, downloaded again, and
  removed with their folders and saved metadata. The old row remained valid
  after the root moved.
- `pnpm verify:location-ui` → pass; the built app showed the seeded custom
  folder in **Settings → Data**, offered Change folder and reset, and reset the
  live path and bridge value to the real Downloads folder. The same harness
  passed against `release/win-unpacked/Kryvex.exe` after
  `electron-builder --dir` rebuilt the unpacked app.
- `pnpm verify:torrent-restore-ui` → pass; the built app opened with a seeded
  queue and the Downloads hub rendered the restored row as `Paused` with a
  `Resume` action, no active speed and zero peers.
- `pnpm verify:browser` → pass; find-in-page reported `1 of 3`, zoom reached
  110% on the live webview and reset to 100%.
- Setup build → exit 0; produced `release/Kryvex-Setup-0.5.0-x64.exe`
  (`991be75a…3206`, 114.5 MiB) and `release/Kryvex-Portable-0.5.0-x64.exe`
  (`42cc1530…89c8`, 114.3 MiB). Both report version 0.5.0 and `NotSigned`.
  The setup installed silently to a custom temporary folder, and the installed,
  portable and unpacked builds each completed all seventeen capture routes;
  the packaged app also passed the download-location UI harness. A seeded
  queue rendered the restored torrent as paused with a Resume action in the
  unpacked, portable and installed builds. Silent uninstall removed the
  folder, both shortcuts and the uninstall entry.
- Download-manager harness → exit 0; completed file path, exact bytes,
  collision-safe second filename, remove-record and delete-file all verified.
- Torrent harness → exit 0; loaded the built main-process manager and
  WebTorrent in Node with a path shim, added a real `.torrent` and magnet,
  transferred bytes from a loopback seeder, reported live seeder counts,
  paused/resumed, and deleted the managed folder. A fresh manager then restored
  both rows as paused with zero live counters and no client, hydrated each only
  on Resume, verified the local pieces, transferred again, and removed both
  folders and saved metadata.
- Torrent IPC/UI harness → pass; `window.kryvex.torrentsAddMagnet` rendered one
  row in the Downloads hub with protocols and stats, and removal cleared it.
- Media-permission harness → pass; a real webview `getUserMedia({audio,video})`
  reached the shell prompt, Allow produced two tracks, Block stayed denied, and
  an untrusted origin inherited nothing.
- Privacy harness → pass; `https://example.com/?utm_source=kryvex&keep=1`
  became `https://example.com/?keep=1`, a local HTTP-only host served through
  `127.0.0.1.nip.io` settled on HTTP after the HTTPS attempt was refused,
  EasyList Cookie appeared in the roughly 121,700-filter engine, and canvas and
  WebGL readbacks were farbled, stable and restored to native output when the
  fingerprint toggle was turned off.
- Default-browser harness → pass; status, http(s)-only argv filtering, queued
  URL drain; dev run did not change the system default.
- Live module probe: `https://sohbet.xiondigital.net/` loaded with
  `loading: false` inside a `persist:svc-*` webview.
- Repository scan: no tracked `node_modules`, build output, temporary checkout,
  env files or credential patterns; README image references all resolve.
- Dev-only Vite defect found and fixed: brand JSON cannot be imported while
  `brand/` is configured as `publicDir`; `publicDir` is now disabled, the logo
  is imported through `src/assets.ts`, and the window icon path is resolved
  relative to the compiled main entry. Dev host pinned to IPv4.
- Non-capture `pnpm dev:electron` was started repeatedly; Electron ran and
  printed its DevTools endpoint. Renderer content in dev was **not** captured
  visually (production captures are the visual evidence).

## Batch: unified search, path rules, sign-in pop-up (2026-11-08)

`electron/search-rules.ts` and `electron/search.ts` add Kryvex's first unified
search: one query in the main process over the services, browser history,
bookmarks and downloads the app already keeps, ranked by rules the renderer
shares for its own commands. The command palette is the surface — with a query
typed it merges those commands with the index's records into one ranked list,
grouped by source, and Ctrl+K opens it — and a result opens the module, a
Browser tab or the downloaded file. Nothing is indexed to a second file, and
nothing is sent anywhere. 14 unit tests in `tests/search-rules.test.ts`.

The disk and model path rules now choose the path implementation from the value
itself (`electron/disk-rules.ts`, `electron/model-rules.ts`). On Windows nothing
changes; elsewhere a Windows path is read as the Windows path it is, so the
containment, drive-root and deletion guards are the same rules everywhere
instead of silently answering "outside" on another platform. That is also why
the seven Linux-only failures in `tests/disk-rules.test.ts` and
`tests/model-rules.test.ts` are gone: the suite is **1,221 passing in 103
files** in this workspace, typecheck clean.

`scripts/verify-signin-popup.cjs` checks the service sign-in pop-up in the
window a provider SDK actually uses: a blank `window.open` is created, shares
the module's session, is navigated afterwards by its opener, and loads Google's
and Microsoft's own sign-in pages; a pop-up to a non-web address is still
refused. It is opt-in (`pnpm verify:signin-popup`, or the CI `signin_popup`
input) because it reaches the internet, and on a Windows runner it passes all
eleven checks against Google's and Microsoft's own sign-in pages — the output and
the run id are in `docs/TESTING.md`.

## Known gaps

- Windows only; no macOS/Linux run or platform icon sets.
- No code-signed installer. Updates verify SHA-256 against the release's own
  checksum list; that does not prove publisher identity. Portable and git
  builds never self-replace, and there is no delta, beta or rollback channel.
- No module hibernation. The browser keeps per-tab zoom for the current
  session; the engine panel's default zoom only seeds origins without a stored
  zoom level, and there is no UI to clear a single site's zoom yet.
- Torrent rows restore paused, but there is no bandwidth scheduler, ratio
  limit, per-file selection or router port mapping.
- Microphone/camera grants are per origin for the current app session only.
- Fingerprint farbling is a JavaScript preload wrapper, not a Chromium patch;
  worker/offscreen contexts and determined detection remain gaps.
- HTTPS upgrades cover top-level GET navigations only; no interstitial warning
  or full mixed-content policy. Safe Browsing is not implemented because
  Electron does not expose Chromium's protocol.
- State persistence now has a real close/relaunch harness, but it covers
  settings, start view and browser tabs rather than every view's transient UI.
- Some third-party services resist embedding (strict SSO, user-agent checks,
  or a server-side session reset); “Open externally” is the supported escape
  hatch. Discord's own token invalidation is outside the app's control.
- Client-mod injection is deliberately not shipped; compounds and a gated
  emulator are designed but not built (see
  `docs/PLATFORM_PLAN.md`). Local models ship as the GGUF runner above; the
  installer now includes the llama.cpp CPU runtime, while weights remain a
  separate, reviewed download.
- Notifications are all-or-nothing for service modules; there is no per-service
  mute or notification history in the shell yet.
- Unified search reaches services, browser history, bookmarks and downloads
  from the palette. Workspaces, saved settings and user-script records are not
  in the index, there are no per-source filters, and there is no dedicated
  results view with more room than a palette row.
- There is no backup or restore. The state file can be copied by hand, but there
  is no snapshot, preview or recovery path, and no versioned export.
- There is no knowledge store: no notes, collections, highlights or vault, and
  Vexium's context is one page at a time.
- “Kryvex” clearance unresolved (above).

## Next concrete action

0.9.4-hotfix.1 is the first hotfix of 0.9.4, cut from the `v0.9.4-hotfix.1` tag:
the version line stays at 0.9.4, the build wears `-hotfix.1`, and the packaged
`ProductVersion` is still `0.9.4.0` with the suffix in `FileVersion`. It carries
two Home-board corrections. The world clock lists looked-up cities rather than
zones — a user in İzmir reads **İzmir**, not Istanbul — each row can be removed,
and a 12/24-hour switch drives both the card and the board header. The "quick
capture" inbox, which stored typed lines and never removed them, is replaced by a
screen capture and recorder that targets an open service, a window or a screen,
takes a still or a clip, and writes the file through a native save dialog in the
main process. See `docs/RELEASE_0.9.4-hotfix.1.md`.

0.9.4-hotfix.1 is published from the `v0.9.4-hotfix.1` tag (workflow run
[40338277766](https://github.com/XiONDiGiTaL/Kryvex/actions/runs/40338277766),
commit `c2cb7cc`): stable and marked **Latest**, so an installed 0.9.4 is offered
it, with the Setup (134,363,017 B, `c8ff3374…7982e5`), the Portable (134,125,865
B, `3df2e0b5…3876856`) and `SHA256SUMS.txt` (207 B). The `web` job republished
the client, so `https://xiondigital.net/Kryvex/` serves this machine's bundle
(`assets/main-DEX2m-Ju.js`, `assets/main-BKKSMrRQ.css`), reports
**v0.9.4-hotfix.1** and caches `kryvex-web-0.9.4-hotfix.1-v1`. Next: a real
capture and a recorded clip saved through the dialog on an installed hotfix
build, and the phone pass Kryvex Link still owes.

0.9.4 is a feature release, so it moves the version line rather than wearing a
`-hotfix.N`. It is cut from the `v0.9.4` tag with the Setup, Portable and
checksum assets, and it carries **Kryvex Link**: the desktop serves one small page
on the local network, a phone pairs with a six-digit code, and from then on it
has the clipboard in both directions, file transfer in both directions, a link
that opens a Kryvex tab, and a remote for the player. The link is off until its
switch is turned on, it binds private addresses only, and nothing leaves the two
devices. The batch also gives Lexium an in-house engine: transcription runs
through Vexium Core on this machine with no server to install, the external
Whisper path is kept for anyone who has one, and the service now explains how to
set that up instead of failing at a new user. Secret services moved behind a
collapsed tab that asks once before the tools appear, the emulator's EmulatorJS
GPL-3.0 notice is recorded and shown in its view, the Home calculator is sized to
the Board Guide card it sits beside, and a floating service window carries a
standard right-hand minimize / maximize / close cluster. See
`docs/RELEASE_0.9.4.md` and `docs/LINK.md`.

0.9.4 is published from the `v0.9.4` tag (workflow run
[40321535192](https://github.com/XiONDiGiTaL/Kryvex/actions/runs/40321535192),
commit `758f485`): stable, with the Setup (134,356,680 B,
`ef7b19df…b81794fc`), the Portable (134,119,446 B, `02b76d0c…6a5f05b5`) and
`SHA256SUMS.txt`. The tag also rebuilt and republished the web client, so
`https://xiondigital.net/Kryvex/` serves the same bundle this machine built
(`assets/main-DW2l--5U.js`), reports **v0.9.4** and caches
`kryvex-web-0.9.4-v1`. Next: a real phone on the same network for the Link
pairing and touch layout, and a companion app if the web page is not enough.

0.9.3 was cut from the `v0.9.3` tag with the Setup, Portable and checksum assets:
a correction release for the Vexium Core button, which on a machine that already
held the 3B read "Downloading 0%" while it was only starting the server. The busy
label now comes from the press (`coreBusyState()` in `src/lib/vexium-core.ts`), so
the switch path reads **Vexium Core is starting…**; the docs now describe both
upgrade paths as measured, with **Install Vexium Core 3B · 1.96 GiB** before the
file is on disk and **Switch to Vexium Core 3B** after. Nothing else changed, and
the web bundle was rebuilt and republished at 0.9.3 (`gh-pages` commit `b471451`,
footer **v0.9.3**, cache `kryvex-web-0.9.3-v1`). From here the version line is
held: a small fix ships as a `-hotfix.N` of the release it patches
(`0.9.3-hotfix.1`), the tag itself now rebuilds and publishes the web client, and
1.0 is reserved for a major whose features all work out of the box. Policy:
`docs/UPDATES.md`.

0.9.2 is published from the `v0.9.2` tag with the Setup, Portable and checksum
assets, carrying Vexium Core as the assistant the app installs from a first run
(reviewed 3B weights, one identity prompt, deterministic maths/units/distance/
date tools) and the pinned-service drag that now works upward as well as down.
The core is fetched once from `XiONDiGiTaL/Vexium-Core` with its byte count and
checksum pinned in the app, so no weights are bundled and no other local runtime
is advertised on a fresh install. 0.9.1 was published from the `v0.9.1` tag with
emulator link play, floating service windows and the completed translation
sweep; installed 0.9.0 builds pick it up through **Settings → Updates**.
0.9.0 was published from the `v0.9.0` tag: Google hosts report the bare Chromium
agent with Chromium's own client hints and the `window.chrome` surface, which is
what moved Google from its reduced `WebLiteSignIn` flow to the regular
`GlifWebSignIn` one, and a Google service now finishes its sign-in inside its own
module instead of in a stray window. Verified against the live site (10/10 on
`pnpm verify:google`, five variants on `pnpm verify:identity-matrix`) and on the
installed build, where the Gmail module read `mail.google.com/mail/u/0/#inbox`
after a real sign-in with mobile verification. Next: confirm a fresh sign-in
end to end in the frame, then code signing.

0.8.8 is published from the `v0.8.8` tag with the Setup, Portable and checksum
assets, so installed 0.8.7 builds pick up the bundled llama.cpp runtime, the
rearrangeable Home widgets, the service-dock volume and repeat controls, and the
opt-in Spotify ad guard through **Settings → Updates**. 0.8.9 is published from
the `v0.8.9` tag, so installed 0.8.8 builds also pick up
Vexium Core as the local stack the app starts and names on its own page, Spotify
and YouTube playlist import in the player, the Google account-page sign-in fix,
and the Home calculator and ECB converter. That converter's endpoint moved to
`api.frankfurter.dev` after the published web build exposed the old host's CORS
failure; the web bundle was rebuilt and republished with the fix. The local EXEs
were exercised from `release/win-unpacked` against a copied profile — Vexium Core
started itself, the card went RUNNING → STOPPED → RUNNING, and a streamed reply
arrived — and the installed copy at `C:\Kryvex` showed 0.8.9 and started the
runtime on launch (`docs/TESTING.md`). The published assets match
`SHA256SUMS.txt`, and `gh-pages` serves 0.9.3 with the cache name
`kryvex-web-0.9.3-v1` (republished at 0.9.3 on 2026-10-25). Next:
code signing, the PWA client on Android (no APK),
and the compound manifest and permission sheet described in
`docs/PLATFORM_PLAN.md` before adding any branded add-on.
## Directive batch: services, player, rooms, currency, type, Lexium

The consolidated tester directive landed its foundational and Phase 1/2 work.
Service lifecycle, emulator saves and the HUD audit shipped earlier in this
branch; this batch adds the rest of what the report listed and stops short of
what needs a second machine or a native helper.

- **Currency**: the picker now offers the whole ECB set, TRY included, with a
  searchable menu; the card states the source (ECB reference via Frankfurter),
  the quotation date, the fetch time and a staleness warning, and distinguishes
  "the source does not quote this currency" (HTTP 404) from being offline.
- **YouTube**: the stage is a real 16:9 box, the embed overlay follows a
  ResizeObserver plus a slow reposition while it plays, and embed errors are
  reported by cause (owner disabled embedding, removed, referer, live).
- **Spotify**: a playlist row without an `audioPreview` is kept and labelled, so
  a modern playlist no longer imports as "no playable tracks"; a 403/429 from
  the provider reads as a refusal instead of a connection problem. Full tracks
  remain impossible in this shell: Spotify's Web Playback SDK needs Premium
  plus Widevine EME, and Electron ships no Widevine CDM.
- **Rooms**: one application-wide session, so switching service keeps the
  membership and the chat, with day separators, deduplicated messages on
  reconnect, an explicit Reconnect, late-join stream renegotiation, share audio
  mute, stream volume, size, fullscreen, pop-out fallback, local audio monitor,
  a draggable and resizable translucent chat overlay, and opt-in remote control
  that injects real input into a shared Kryvex app (screen captures need a
  native helper and say so).
- **Visualizer**: five modes, a level control, album art and a YouTube thumbnail
  fallback, drawn from a cached Web Audio graph for the audio Kryvex decodes.
- **Typography**: one scale and one curated family in Settings, applied by
  rewriting the six size tokens so nothing is downloaded and layouts reflow.
- **Pinned order**: drag with an insertion rule, plus Alt+Arrow for the keyboard,
  persisted by reordering the service list itself.
- **Lexium**: transcription and the health check run in the main process, which
  is what fixes "the server cannot be reached" — a `file://` renderer sends
  `Origin: null` and a local Whisper server need not answer a CORS preflight.
  Failures now name the address, the HTTP status and the server's own message.
- **Translation**: a coverage test measures every `t()` literal in three
  languages; the new copy is translated and the historical backlog is recorded
  in `docs/I18N.md` with a ratchet so it cannot grow.

Still open from the directive: emulator netplay (needs a deterministic two-client
transport and a second machine to prove it), movably resizable Workspace
windows, per-service pinnable secret tools, and a translation sweep of the ~380
pre-existing strings. Remote control is limited to Kryvex app captures, and the
rooms evidence is code plus single-client checks only.

## Directive close-out: link play, floating modules, translation sweep

The last three items the tester directive left open are in, and the batch that
preceded them was verified again rather than assumed.

- **Emulator link play.** Two copies of Kryvex play one cartridge through the
  Rooms transport, with no relay of ours. The host sends the cartridge once
  (base64 chunks, reassembled only when every chunk arrived), streams its own
  pad, and hands the guest a save state every 1.5 s; the guest restores those
  checkpoints and streams its pad back. Both cores see two standard-mapping
  pads even when the machine has one controller, because the frame's
  `navigator.getGamepads` is patched for the session and restored afterwards.
  Seats, chunk assembly and the pad packing are pure functions in
  `src/lib/netplay.ts` with tests; `electron/party.ts` carries the action.
- **Floating modules.** Any open service can be detached from the stage into a
  movable, resizable window that stays over the workspace while another view is
  used. The `<webview>` is never re-parented, so the session, media and scroll
  position survive the move. Geometry rules (minimum size, title-bar
  reachability, cascade, resize) are in `src/lib/floating.ts` with tests.
- **Translation sweep.** The historical backlog is translated: the counts fell
  from 383/408/395 to 41/68/56, and the remainder is a documented list of
  product names, protocol tokens, units and words that are already the same in
  the target language. See `docs/I18N.md`.
- **Verification.** `npm run typecheck` is clean for both projects, `npm test`
  is 679/679 across 66 files, and the production renderer build succeeds.

Still open, unchanged: code signing, a real two-machine link-play session and a
second account for the Google sign-in path, remote control beyond Kryvex's own
captures, and the per-service pinnable secret tools.

## The arcade's blank field

The Arcade service (x535) rendered the xiondigital.net header, half a hero and
then a black field, and repeated visits stayed that way. The page was not at
fault: the guest was laid out at **1126x150**. `<webview>` is a replaced element
like `<iframe>`, and `height: 100%` does not resolve against a frame whose height
comes from `flex: 1`, so the guest silently kept Chromium's default 300x150
instead of the frame's 641. The page therefore painted its first 150 pixels and
nothing else, and no card ever crossed the `IntersectionObserver` threshold that
raises the arcade's cards from `opacity: 0` — so the grid, the footer and the
rest of the hero were all present in the DOM and invisible.

`.arcade-view .arcade-frame > .webview` is now anchored with
`position: absolute; inset: 0`, the same way `.service-frame` anchors the service
stage's guests. The guest then reports 1126x639 inside a 1128x641 frame, the
first three cards reveal, and the page scrolls to its real 1552 px height.

`verify:inhouse` now connects to the guest's own target, which is the only place
the fault was visible: it asserts the guest fills its frame, that every card
inside the viewport is revealed, and that the page lays out taller than its
viewport. The content checks are reported and skipped when the page does not
arrive, because the arcade is a live site; the layout check does not depend on
it. All 34 checks pass.

## Built-in tools on the pinned rail drag like services

A pinned service could be dragged onto the Workspace canvas to open a window; a
pinned built-in tool could not, because the tool rows published no drag payload
at all. They now do, under their own MIME type (`application/x-kryvex-tool`) so
the two gestures stay apart: the rail's pin target only reacts to the service
payload, and the canvas accepts either.

What a drop does depends on what the tool owns:

- **Arcade, File Forge and Canvas** open in a window at the point they were
  dropped, exactly as a service does, and nothing is added to the service list.
- **Lexium, the player, the emulator, Disk pulse and Kryvex Link** keep one
  session each — a partition, a server, an emulator core — so a second copy in a
  window would be a second session wearing the first one's name. The drop opens
  the tool's own view and says so: *"{name} keeps one session, so it opens in its
  own view instead of a second copy."* translated into Spanish, German, French
  and Turkish.

The tool pin rows carry `data-tool`, and a built-in window frame now carries
`data-window` (the map id, e.g. `tool:canvas`), which is what lets a harness
target one window rather than "the tool window". `verify:workspace` drags a
Canvas pin into the canvas and asserts the window lands inside it, holds the
sheet and adds no record, then drags the Lexium pin and asserts the note and
that no window was opened. 34 checks pass, `tsc` is clean for both projects, and
the drag payload has unit tests for both MIME types.

## PlayStation in the secret emulator, and why Dreamcast is not

**PlayStation (PSX) is in.** `ROM_SYSTEMS` gains `psx`, core `psx`, which
EmulatorJS resolves to `pcsx_rearmed` or `mednafen_psx_hw`; both accept the same
containers, so the slot offers the two self-contained ones — `.chd` and `.pbp`.
A bare `.cue` is a manifest with no picture data and one file cannot carry the
`.bin` beside it, so the system note says to pack the pair into a `.chd` or a
`.pbp` instead. Disc images are measured against a new `MAX_DISC_BYTES`
(768 MB, a CD plus room) rather than the 64 MB cartridge cap, and `isDiscSystem`
is what decides which cap applies. The BIOS slot already existed and takes
`scph*.bin` unchanged; the copy now says the PlayStation needs one to start at
all. Memory cards come back through the core's `srm` save, so they land in the
existing battery store.

Verified by driving the built app over CDP with a throwaway `.chd`: the slot
reports *PlayStation* with its note, and the sandboxed frame fetches
`loader.js`, `emulator.min.js`, `cores/reports/pcsx_rearmed.json` and
`cores/pcsx_rearmed-wasm.data` from the official CDN, constructs
`window.EJS_emulator` and creates its `gameManager` — the core's runtime is up,
not merely the shell. The image was junk, so **no game was booted**: a real
disc needs a real `.chd`/`.pbp` and a PlayStation BIOS, neither of which this
repository can ship.

**Dreamcast and Naomi are not possible with this engine.** EmulatorJS publishes
no core for them: its `cores.json` lists 48 cores on `stable` and `latest` and
52 on `nightly`, and none of them is Flycast, Reicast or any Dreamcast/Naomi
build; `emulator.min.js` contains no `flycast`, `dreamcast`, `naomi`, `reicast`
or `dc_boot` token at all. There is therefore no core name to set and no BIOS
path that would do anything, and inventing one would have shipped a format
button that fails on first use. The panel now says so where it already lists
the formats with no core here: *"Atari 8-bit computers, Pokemon Mini, Arduboy,
Dreamcast and Naomi have no EmulatorJS core here…"*. Real Dreamcast support
would mean a second emulator engine (Flycast compiled to WASM) behind its own
sandboxed frame, with its own licence review and BIOS handling — a separate
piece of work, not a line in `ROM_SYSTEMS`.

## Nintendo 64, link play that can renegotiate, and a pop-out that can be parked

**Nintendo 64 is in.** `ROM_SYSTEMS` gains `n64`, core `n64`, which the engine's
own manifest resolves to `mupen64plus_next` with `parallel_n64` as the fallback.
A `.n64`, a `.v64` and a `.z64` are one dump with different byte order and every
one of them opens the same core, so the extension never asks the user to guess a
console. It is a cartridge, so it is measured against the 64 MB cartridge cap and
not the disc cap; the system note warns that the core starts slower and wants
more memory than the 8-bit ones, in five languages.

Measured by loading a probe `.z64` through the built app over CDP and reading
the sandboxed frame's own resource timeline: it fetches
`cores/reports/mupen64plus_next.json` and `cores/mupen64plus_next-wasm.data`,
`window.EJS_emulator.getCore()` answers `mupen64plus_next`, and the
`gameManager` exists. The probe was junk, so **no game was booted** — that needs
a real cartridge, which this repository cannot ship.

**Link play could not renegotiate.** A guest that pressed *Join* before the host
pressed *Host this cartridge* waited for ever: the room does not replay a frame
to a seat that had not opened one, the host's own hello found an empty peer list,
and the panel sat on "Asking the host for the cartridge…" with nothing to retry.
The guest now repeats its announcement every three seconds until the cartridge
arrives, and stops with an explanation — *"No host answered. The other machine
has to open this cartridge in its own emulator and press Host this cartridge."* —
instead of waiting on a packet that was dropped before it existed. Sending the
cartridge twice is what that would otherwise cost, so the host remembers the
peer it sent to (`shouldSendCartridge`), and the new `ask` frame is the guest's
explicit "it never arrived": the panel grows an *Ask again* button while it
waits. The screen also carries the link's state now — a badge over the picture,
quiet while it waits and lit once both ends run the same cartridge — because the
engine draws no netplay indicator of its own.

Verified in the same CDP run: posting the shell's two-seat `kryvex-netplay`
frame into the sandboxed page makes the frame's own
`navigator.getGamepads()` answer with *Kryvex link pad 1* (both buttons held)
and *Kryvex link pad 2* (its stick axes), which is the input path the core
reads. A two-machine session was **not** run here: it needs two live peers, and
neither the room transport nor the controllers can be simulated honestly.

**The engine does ship netplay — hidden, experimental and relayed.** A stale
comment in the host document said it had none, and reading the 4.2.3 bundle
corrected that: netplay is gated on `EJS_DEBUG_XX && EJS_EXPERIMENTAL_NETPLAY,
hosts its button in the bottom bar, and defaults `config.netplayUrl` to
`https://netplay.emulatorjs.org` over socket.io. That is why the user saw no
sign of netplay in the emulator: the button is hidden unless debug mode is on,
which is also the only way to turn the feature on. Kryvex still does not enable
it — the relay is a third-party beta service and routing a session through it
would move game data off the peer-to-peer path the room promises — but the
comment and the docs now say so instead of claiming the feature does not exist.
An opt-in would have to state that trade-off in the UI.

**A popped-out room can be parked on the Workspace.** It used to hover over
every view for good: its record said `detached` and a canvas is measured in
different pixels, so dragging it towards the board only slid it around the
window. `moveWindow` now translates across the boundary in both directions — a
float dragged onto the canvas becomes a canvas window where the title bar was
released, and a canvas window pushed more than 48 px past the board becomes a
float over the rest of the app — with the canvas's own origin in `WindowSpace`,
because the surface starts below the header and right of the sidebar. The
margin is what stops a window that merely touches an edge from changing
surfaces by accident.

**Leaving a room no longer strands its pop-out.** The window holds a live
session, so leaving the room and coming back left it standing over a room that
was gone. It now docks itself when a room that was live ends, and a pop-out
taken from the lobby is left alone because nothing ended there.

`verify:shell-batch` proves both gestures in the built app: 26 checks, including
dragging the pop-out onto the Workspace (it becomes an `absolute` window inside
the canvas and still holds the room), dragging it back off (it becomes a `fixed`
float again) and *Bring it back* afterwards. The harness waits for the shell's
own canvas measurement before dragging — without that it raced the effect and
the drag landed untouched.

**Dreamcast, Naomi and the RetroArch question are scoped, not built.** See
[EMULATOR_ENGINES.md](docs/EMULATOR_ENGINES.md): the engine publishes no
Dreamcast/Naomi core, upstream Flycast is GPLv2 and only exists in WASM as a
third-party build to prove, vendoring or forking RetroArch (GPL-3.0) would make
the whole distribution GPL, and a native RetroArch sidecar is the only honest
route to "every core, PS2 included".

## Flycast WASM, measured instead of assumed

**The scope became a measurement.** `pnpm verify:flycast` downloads the pinned
`nasomers/flycast-wasm` v1.0 release, refuses it unless both files match their
size and SHA-256 (`1f2ae9af…` / `db2b87d8…`), serves it with the COOP/COEP
headers its README asks for, and drives it in an Electron window. Nothing is
committed from upstream and nothing is bundled: the harness fetches on demand,
like any other core.

What it measured on this machine: **124–145 ms** to instantiate a 10.4 MB wasm
with **256 MB** of heap and 109–110 exports; `Module.FS` present; `main` called
and **returned** 292 ms later on a junk image. Two findings matter more than the
timings:

- **The core is written for a frontend, not for a page.** A bare host dies on
  `querySelector('!parent')` — that is Emscripten's `specialHTMLTargets` hook,
  and EmulatorJS passes its container as `Module.parent`; the core also reaches
  for `Module.callbacks.setupCoreSettingFile` and `window.EJS_emulator`. Passing
  `Module.parent` gets `main` running, and the next wall is a null entry in its
  callback table, which only the frontend installs.
- **The release's asset name does not match its own loader.**
  `findWasmBinary()` asks for `flycast_libretro_upstream.wasm` while the asset is
  `flycast_libretro.wasm`; without the rename it aborts with *"both async and
  sync fetching of the wasm failed"*.

**Dreamcast and Naomi are still not offered**, and the reason is content, not
courage: a BIOS dump and a disc/cart image are needed to measure a frame, and
this repository ships and downloads neither. Shipping a Dreamcast button on the
strength of "it instantiates" would be exactly the half-working service the 0.9.x
line is supposed to avoid. The integration shape is now written down
([EMULATOR_ENGINES.md](docs/EMULATOR_ENGINES.md)): the frontend loads
`cores/<core>-wasm.data` from a data path and looks it up in `cores.json`, so a
second engine means a locally served, cross-origin-isolated origin — which the
current sandboxed `srcdoc` frame cannot be — plus a licence decision about
serving the frontend's own GPL-3.0 files from a Kryvex process.

## The second engine is in: Dreamcast behind a gate

**The measured scope became a shipped feature.** The Flycast proof from the
previous batch answered "does the binary load"; this batch answers the question
under it — can the app hand that core to the frontend it already runs without
bundling a byte of it, and can the user turn it on and off? Both are now yes,
and the Dreamcast system exists only while the switch is on.

- **`electron/flycast-core.ts`** owns the network. It fetches the two pinned
  files (`flycast_libretro.js`, `flycast_libretro.wasm`, 10,711,369 bytes) into
  `userData/flycast/v1.0/`, streaming each into `<file>.part` and verifying size
  and SHA-256 before a rename. It re-hashes on the way out, because the
  payload is the one point where bytes reach a code loader. The renderer can ask
  for a status, an install, the verified payload, a removal or a cancel — never
  a URL, host, path or version.
- **`src/lib/flycast.ts`** is the packer. The frontend wants one zip named
  `<core>-wasm.data`; the release is two loose files, so this builds a **stored**
  archive in memory — CRC-32 per entry, local headers, central directory, EOCD —
  plus a `core.json` naming the core and its extensions and a `license.txt`
  carrying the attribution notice.
- **The frame** takes that archive as bytes over `postMessage`, turns it into a
  blob and maps it in `EJS_paths` under `flycast-wasm.data` and
  `flycast-legacy-wasm.data`. Nothing is served from disk; a sandboxed `srcdoc`
  document has no origin to serve from, so the earlier note that this needed a
  local, cross-origin-isolated server was wrong — the frontend accepts a blob
  override.
- **The panel** adds an off-by-default switch, a download state with a progress
  bar, install/remove, and a credit line. Off means the console list has no
  Dreamcast entry, `.cdi`/`.chd`/`.zip` are not accepted, and nothing is fetched.

**Measured, through the real frontend.** `pnpm verify:flycast -- --frontend`
compiles the app's own packer, builds the archive from the pinned release and
drives EmulatorJS exactly as the shell does:

| Measurement | Result |
| --- | --- |
| Packed archive | **10,712,194 bytes** from `flycastCoreZip` |
| Archive requested by the frontend | **1 time**, unzipped |
| `core.json` | read: core name **`flycast`** |
| Runtime | **`EJS_Runtime` defined** from the packed zip |
| Module | **instantiated, 111 exports**, 256 MB heap |
| WebGL2 setting | **true** → the plain build was requested |
| Game | **aborts on the junk image** — no BIOS, no disc |

Two findings shaped the code, and both came from running it:

- **A report blob is never parsed.** EmulatorJS fetches
  `cores/reports/<core>.json` with `responseType: "text"`; for a blob URL it
  reads bytes instead, so `buildStart` is missing, the core cache is disabled
  and `webgl2Enabled` falls to false — which makes it ask for
  `flycast-legacy-wasm.data`, a build this release does not publish. The flag
  is settable directly (`EJS_defaultOptions.webgl2Enabled = 'enabled'`), and
  that is what the frame sends now. Measured after the change: `webgl2: true`,
  plain build, core up.
- **The harness cannot read a core that is running.** Once the core's main loop
  starts it owns the renderer thread, so a CDP `executeJavaScript` never
  returns. The harness page posts its own state to the server on a timer
  instead, and the last report that arrives is the result. The first version
  hung for seven minutes learning this.

**Naomi is not offered, and the reason is mechanical.** The frontend picks the
boot file inside a set by extension from the core's own registry, and `bin` is
on that list — so a Naomi set's first `.bin` is passed as the game instead of
the archive, and the board cannot boot. It also wants a multi-file BIOS where
the slot carries one file. The panel says Naomi is still not offered rather
than shipping a button that fails on first use.

**Link play refuses a Dreamcast game.** The room's link is checkpoint-based: a
whole save state every 1.5 s. A Dreamcast state is far larger than that interval
can carry, so the panel explains it and suggests loading the same image on both
machines. Save-state keys stay `system:name-hash:size`, so a Dreamcast state can
never be offered to a cartridge core.

**Not measured:** no Dreamcast game was started — that needs a BIOS and a disc
image, neither of which this repository ships or downloads — and Naomi has no
path at all yet. The install-to-play path on a packaged build needs a real BIOS
on a real machine. Everything above is either measured on this machine or
explicitly marked as not.

Checks: `pnpm typecheck` clean for both projects, `npx vitest run` **1026 tests
across 90 files**, `pnpm build` clean, `pnpm verify:flycast` (bare and
`--frontend`) both reporting the numbers above, and the i18n audit clean across
57 renderer files.

## Netplay that is netplay

**The gap, stated honestly.** `docs/EMULATOR_ENGINES.md` already said that link
play is a checkpoint channel: the host hands the guest a whole save state every
1.5 s, so a guest that runs its own core re-simulates between corrections and
feels every one. That is fine for "two people, one cartridge, no third party",
and it is not netplay. Real netplay needs the two cores to consume the same input
on the same frame, which is an engine feature — a transport cannot add it. A
Dreamcast state is also far larger than 1.5 s of that channel can carry, which is
why the panel refuses link play for it.

**The frontend's own netplay is not the answer.** It exists, but upstream's
maintainer calls it "a mess right now" and it has not reached stable; it is also
relayed through `https://netplay.emulatorjs.org`, which would move game data off
the peer-to-peer path the room promises. Switching it on would ship a button that
sometimes works and sometimes does not — the thing this line of releases avoids.

**So netplay runs on RetroArch, and Kryvex does not ship it.** RetroArch's netplay
is the mature implementation and it is scriptable: `-H` hosts and waits, `-C
<host>` joins, `--port` defaults to 55435. The new sidecar
(`electron/retroarch.ts`, `electron/retroarch-catalogue.ts`) finds the copy the
user installed, lists the cores actually present in its `cores/` folder, writes
the loaded cartridge to `userData/retroarch/roms` (cleared on every start), and
spawns host or guest, stopping it on quit. The renderer can ask for a status, open
the main process's file dialog, start a session or stop one; it cannot name an
executable or a URL, and the join address is parsed before it becomes an argument
(`fe80::1`, `10.0.0.4`, `host:port` are accepted; schemes, paths, spaces and
out-of-range ports are refused with a sentence).

**Licence position, unchanged.** RetroArch is GPLv3. Kryvex neither bundles nor
downloads it and does not link against it — the user installs it and its cores
through RetroArch's own updater, and Kryvex only launches what is already on the
machine. That is why this feature has no downloader, no hash pin and no URL
catalogue: the one place a downloader would have forced a curation of per-core
licences (some are non-commercial) is the place it was not built.

**The panel** adds **NETPLAY (RETROARCH)** to the Emulator view: where RetroArch
was found (or a button to point at another copy), the core for the loaded console
or the exact file that is missing (`fceumm_libretro.dll`), the host's LAN address
with the port, a host/join pair, stop, and the two requirements people trip over —
the same core on both machines and TCP 55435 reachable on the host. It polls the
sidecar every 5 s because RetroArch can be closed from its own window, and it
never claims "connected": there is no machine-readable session line, so the two
players confirm each other by nickname inside RetroArch.

**Rooms are untouched.** Link play, chat and sharing still work exactly as they
did; netplay is a second, independent path. The two are documented side by side in
[NETPLAY.md](docs/NETPLAY.md), including the manual two-machine test plan.

**Measured here, with `pnpm verify:netplay`.** RetroArch is not installed on this
machine, so the harness supplies a fake one — a copy of `cmd.exe` named
`retroarch.exe` beside a `cores/` folder — and checks Kryvex's own half end to end:
22 consoles listed with nothing installed, a differently named executable refused,
the chosen copy reporting its Flycast and FCEUmm cores, a console with no core
refused *with the candidate file names*, an undialable address refused, the
cartridge written byte-for-byte under `roms/`, the process spawned and its exit
and stderr captured, `10.0.0.4:55535` parsed into a session, and `stop()` returning
the sidecar to idle. Ten checks, exit 0. Plus 11 unit tests for the flags, names,
addresses and cartridge naming.

**Not measured:** no netplay session was played. The fake executable exits on the
first flag it does not understand, so no host waited for a guest, no frame crossed
a network and no latency was observed; `stop()` against a live RetroArch is a state
transition here, not a killed process. The manual two-machine plan is in
[NETPLAY.md](docs/NETPLAY.md). The panel and bridge compile in both TypeScript
projects, and the copy is translated into all five languages with the coverage
ratchet unmoved.

## Vexium-1 12B: a flagship that asks instead of guessing

The ask was a model that is smarter than what shipped, runs on a 20 GB card,
answers in Turkish, and behaves like something that can be sent to look things up
rather than refusing or inventing. It is built, published and wired into the
model panel.

**What it is.** `XiONDiGiTaL/Vexium-1` on Hugging Face, file
`vexium-1-12b-q4_k_m.gguf`, 7,477,209,792 bytes,
`26b5ad94d602c462cfdbe9f005cbdab8e66d60718d1054afc7060d42065b6ecb`, revision
`87c83243356e47dac7cfe5c06b9b2f34126ce500`. The weights are
`Mistral-Nemo-Instruct-2407` at Q4_K_M, **not retrained, merged or fine-tuned**;
three metadata keys changed (`general.name`, `general.description`,
`tokenizer.chat_template`). The card says so in its first table, and the licence
stays Apache-2.0 with Mistral AI's attribution.

**Why the intelligence is not in the weights.** The failures that prompted this
were behavioural — an English answer to a Turkish question, a refusal, a guessed
fact — and none of them need a training run. The contract lives in the chat
template, Kryvex's own system turn and the tool layer (`vexium-planner.ts`,
`vexium-tools.ts`), so a wrong rule is a text edit rather than a re-train.

**Measured, through the template, on this machine** (`llama-server --jinja`,
Vulkan, RX 7900 XT, 99 GPU layers, 4k context): a Turkish question about today's
Bitcoin price with no sources supplied now *asks* to look it up and states **no**
figure; the same question with one supplied source answers
`Bitcoin'in bugünkü fiyatı 67.412 ABD Dolarıdır.`; `Türkiye'nin en kalabalık şehri
hangisi ve neden?` gets `İstanbul. Çünkü en büyük nüfusa sahiptir.`; `What is the
capital of Turkey?` gets `Ankara`; ~73 tokens/s. The first build answered that
Turkish price question in English (`I would look up the current price of
Bitcoin.`), which is why the template was rebuilt and the artifact replaced before
publishing.

**A silent failure worth remembering.** Without `--jinja`, llama.cpp cannot render
a template that uses `set` or filters and substitutes a generic one, so the whole
contract vanished while `llama-cli` looked fine. `buildServerArgs()` now passes the
flag, and `GET /props` returning the 5,109-character Vexium template is the check
that it took effect.

**Wired in.** The panel lists Vexium-1 12B beside the two cores, with publisher,
revision, size, checksum, licence, memory estimate and limits, and downloads only
on a press that also verifies the size and SHA-256 before the file is used. The
Hugging Face resolve URL 302s to `us.aws.cdn.hf.co` (allowlisted by suffix) with
`content-length` equal to the pinned byte count. `ModelManager` labels the flagship
by its quantisation instead of calling it "light", and `pnpm` typecheck plus 52
tests over the catalogue, download rules and assistant prompt pass.

**Not measured:** the 7 GiB download was not run through the app end to end (the
3B path it shares was); no long-form benchmark was run; four Turkish prompts are
not a Turkish evaluation. Nothing here claims a score.

## Channels: what Vexium can read beyond one page

**The question was whether Agent-Reach could be baked into Vexium Core.** It
cannot be, and the reason is structural rather than a matter of effort.
[Agent-Reach](https://github.com/Panniantong/Agent-Reach) is a Python CLI that
installs per-user tooling in `~/.agent-reach` and drives a dedicated browser
which copies a site's cookies so logged-in platforms answer. Vexium Core is a
bundled llama.cpp runtime plus GGUF weights inside an Electron main process: an
installer that does not carry Python, and an app whose whole claim is that it
does not touch a user's sessions. `XiONDiGiTaL/Vexium-1` is a weights repository,
so there is nothing there to host a reader either.

**What the capability does transfer to** is the keyless subset, and that is now
built rather than proposed: `electron/vexium-channels.ts` adds three read-only
channels through the same bounded tool loop as `search` and `fetch`.

| Channel | Reads | Verified |
| --- | --- | --- |
| `github` | repository with README excerpt, stars, licence and last push; an issue or pull request with its top comments; a repository search | live, keyless |
| `discussion` | Hacker News search, or one thread with its leading comments | live, keyless |
| `paper` | arXiv search, or one paper's abstract, authors and date | live, keyless |

**The limits are measured, not assumed.** Reddit answers 403 to an anonymous
read even with a browser user agent. YouTube's watch page still lists caption
tracks, but every `api/timedtext` URL returns 200 with an empty body without a
token minted by the player, the legacy `video.google.com` endpoint does the same,
and the `youtubei` player reports UNPLAYABLE for WEB and 400 for the ANDROID/IOS
clients — so a video channel was removed rather than shipped as a stub that
returned a title and an apology. Those platforms are reachable only by copying a
session, which is the line this file does not cross.

**Wiring.** The planner gained one action, `channel`, with a channel name and a
target; anything malformed still falls back to `answer`, so a model that ignores
the schema cannot break a turn. Targets are re-validated (`owner/name`,
`owner/name#12`, a github.com link, an arXiv id, a story number, or a phrase), a
read is capped at 3,600 characters and 15 seconds, sources arrive numbered, and
the panel shows `Reading from GitHub…` while it runs. Captured README excerpts,
feeds and comment trees are untrusted input and never instructions.

**Checks.** 12 new tests cover the target parsers, the Atom feed parser (which
strips markup before decoding, or an escaped `<x>` in an abstract disappears),
comment flattening, the planner action and the context budget; `pnpm test` is
1,165 passing across 98 files, `pnpm typecheck` and `pnpm build` clean. The three
channels were also read live on 2026-10-30 (Kryvex's own repository, a 1,311-point
Hacker News thread with its comments, and two arXiv abstracts). The first CI run
of this batch went red in `verify:disk`, not here: the harness asserted the
Clean action while the scan's sizes were still landing. It now waits for that
state (bounded at 20 s) instead of sampling one moment, which is the state the
assertion was always about.

**Not measured:** no local model was asked to route through the new action. The
planner prompt was extended and unit-tested, but whether a 1.5B model picks
`github` over `search` for "what does the Tampermonkey repo do" is a prompt
question this change does not answer.

## Sign-in loops and sign-outs: the user-agent override was the bug

**What was reported.** ChatGPT's "Sign in with Google" pushed rapidly and ended
in Google's "too many requests"; Messenger signed out after a while; Discord kept
logging out even though Ferdium, also Electron, held its session.

**What the code did.** `electron/identity.ts` called `contents.setUserAgent()` from
`will-navigate`, `will-redirect` *and* `did-navigate`, choosing between a
"Chrome" agent and a "Chromium" one per host family. Two facts make that a bug
rather than a policy:

1. `setUserAgent` on a WebContents that is mid-navigation installs a new override,
   and Chromium cancels and restarts the pending navigation. An OAuth flow is a
   cross-origin POST plus a redirect chain, so every override replayed it from
   the start, Google counted each attempt, and the account host answered 429 —
   the retry storm was Kryvex's, not Google's. Ferdium's own source carries a
   comment saying it only changes its agent from `did-navigate` for exactly this
   reason, which is why the comparison the user made was pointing in the right
   direction.
2. The two agents differed only in their patch version
   (`Chrome/140.0.6533.99` versus the reduced `Chrome/140.0.0.0`), so the swap
   changed nothing a site wants and everything a fingerprint can see. The brand
   Google inspects is written as a client hint, and always was.

**The fix.** One agent is settled once per guest (`settleUserAgent`), with no
navigation listeners at all; `electron/hardening.ts` writes that same agent on
every request and keeps the brand difference where it belongs — Google's hosts
get `Chromium` brands, everything else `Google Chrome`. `chromiumUserAgent`,
`applicationUserAgent`, `rememberApplicationAgent` and the per-host toggle are
deleted, so the second identity cannot come back by accident. Two held-back
harnesses (`verify-browser-identity`, `verify-google-signin`) were updated to the
single-agent model.

**Checked.** `pnpm typecheck`, `pnpm test` (1,166 passing in 99 files, including a
new `tests/identity.test.ts` that asserts one `setUserAgent` call and that no
navigation listener is registered) and `pnpm build` are clean.
`electron scripts/verify-browser-identity.cjs` passes in the built app: settled
agent `Chrome/152.0.0.0`, Google hints `"Not?A_Brand";v="24", "Chromium";v="152"`,
Chrome brands on ordinary sites. `verify-google-signin` needs a live Google
page and was not run.

**Not claimed.** Google still refuses OAuth inside an embedded user agent by
policy (`disallowed_useragent`), so a Google button in a service module may
still be rejected; email-and-password or a normal browser is the working route.
The Messenger and Discord sign-outs have not been reproduced end to end, so this
fix is a demonstrated cause of navigation restarts, not a proven cure for those
two accounts. What was ruled out by reading the code: partitions are
`persist:svc-*`, storage and cookies are flushed before teardown and on quit, and
nothing clears a partition except the explicit "clear session" action. Next
diagnostic if it persists: attach DevTools to the affected service, record
`did-fail-load` and the `/auth` redirect chain, and compare against the same
service in Ferdium.

**REA.** `morluto/rea` is an MCP server for *reverse-engineering* binaries,
JavaScript/Electron bundles, .NET assemblies and websites. It is a development
instrument, not a runtime dependency, so there is nothing to bake into Kryvex;
it would be useful if we ever needed to compare a shipped Ferdium build without
its source, which we did not — its source is public and was read directly.

**BetterDiscord.** It is a client mod loader: it patches Discord's own ASAR,
injects `betterdiscord.asar` and runs community plugins and themes. It is not a
performance layer, and it cannot be applied to a webview that loads discord.com.
Nor can it be baked in: the loader contains no Discord code, it expects Discord's
own modules and webpack graph to exist around it, so shipping it would mean
redistributing Discord's proprietary client, and shipping it alone would ship
something that cannot run. Nothing from BetterDiscord is bundled and Kryvex does
not patch Discord's client.

The part of it a webview can honestly take is the theme, because a BetterDiscord
theme is a stylesheet. `docs/userscripts/discord-theme.user.js` recolours Discord
through the CSS custom properties that client already publishes, fetches no font,
image or stylesheet, and installs through the user-script engine that already
ships; it applies to `discord.com` and `discordapp.com` and nothing else.

The module takes the same palette by a different route. **Appearance** in a
service's options panel sets a CSS-only sheet that the renderer hands to
`webview.insertCSS` (`src/lib/service-appearance.ts`): `follow` tracks the shell's
active theme, so a planet theme dresses Discord exactly as it dresses Kryvex;
`graphite` is this userscript's palette and `arcade` is xiondigital.net/arcade's
blue on near-black; any catalogue theme can be pinned by id. Discord is recoloured
exactly through its own variables, while any other site gets a smaller sheet for
backdrop, ink, links, selection and scrollbars. No script enters a module:
`electron/userscripts.ts` still refuses a service session.

Verified: 17 unit tests over the rules and the sheets
(`tests/service-appearance.test.ts`), covering sanitising, host matching, the
select round-trip, both sheet shapes, and a generated sheet for each of the 81
themes with no `@import`, `url(`, `expression(` or malformed hex; the full suite
passes at 1261 tests in 106 files, both typecheck projects are clean, and
`scripts/audit-i18n.cjs` finds no unwrapped strings, with the translation ratchet
unmoved. The sheet also renders: `scripts/verify-service-appearance.cjs`
(`pnpm verify:appearance`) drove the Appearance control in a live guest and read
Arcade's `rgb(5, 6, 7)` backdrop, `rgb(236, 237, 239)` text and
`rgb(63, 128, 255)` links back out of it, the same values after following a link,
Mars's `rgb(18, 8, 7)` when pinned, and the fixture's own colours again after
Site colours. That run is Linux under Xvfb. Windows is covered too: run 42657714636 on
`windows-latest` (2026-11-09, `c2a505a`) ran the harness in the `services` CI
batch and printed `PASS verify:appearance (23.9s)` with the same values, so every
push to `main` keeps that evidence current. The
Discord sheet is covered too: run 42664188604 at `7c7d6d9` served a fixture over
TLS at `discord.com` with only the fixture certificate pinned, and read Arcade's
`--background-primary: #0c0e11`, `--brand-500: #3f80ff`, a `rgb(5, 6, 7)` body
and `rgb(63, 128, 255)` links out of the guest while `scrollbar-color` stayed
`auto`, so the generic sheet did not paint; Site colours restored the fixture.

## Batch: sign-in return leg, search memory, Activity Center (8 Nov 2026)

- The sign-in harness carries its own provider on loopback, so the flow past the
  identifier field is proven: test account, consent, the code handed back, one
  exchange, the session, and the refusals a replay and a forged state earn. Its
  routes are also checked without a display (`--self-test`, ten checks), and the
  Windows job runs both the fixture check and the return leg on every push.
  Google and Microsoft remain an opt-in run, and still stop at the identifier
  field.
- The palette remembers the queries that led somewhere and says, on every row,
  what Enter will open.
- The Activity Center exists (`#/activity`): a bounded, local log of what the
  modules raised, per module, with unread counts, read and clear actions, the
  module's notification switch, and click-through into the module. Capture is a
  shim in the service page that records the attempt and still shows the real
  notification; nothing is sent anywhere.
- Verified locally: `pnpm typecheck` clean, `vitest run` 1239 tests in 104 files.
- Verified on Windows by CI run 42453077880 at `7fc2347`: the "Windows" job, which
  runs the fixture check and the return leg on every push, and the opt-in "Service
  sign-in pop-up" job both pass. What that covers is the test account, consent, the
  code, one exchange, the session, the session after a reload, and the two
  refusals.
- The palette harness, in the shell batch that runs on every push, passed on
  Windows at `c0107e3` (CI run 42506818554). In a real window it checked 93 rows
  for a verb matching their group, pressed Enter on a navigate row, an action row
  and a theme row and saw the route, the dispatched capture and the applied theme
  change; then the recent searches: newest first, re-run in place by Enter, a
  repeat moved up rather than duplicated, the same query in another case kept one
  entry, and the list survived a reload.
  The same harness also visits a page: it serves one from a loopback port nobody
  else has, opens it through the deep link the Browser already uses, waits for the
  visit to reach the local index, and checks the History row that appears — the
  "Opens in Browser" verb, the host as its hint, the verb drawn, and Enter leaving
  the palette on `#/browser?url=…` with the Browser loading that page again. That
  passed on Windows at `a7fe664` (CI run 42518210534).
  It downloads a file of its own making too: the Browser fetches an attachment from
  that port, the app saves it into the folder the run pointed it at, and the palette
  offers the filename with "Shows the file" as its hint. Enter must close the
  palette and leave the app where it was — a download row carries the URL it came
  from, so a row that fell through to opening one would have left for the Browser —
  and the run removes the file through the app afterwards. That passed on Windows at
  `bfee69f` (CI run 42537580121).
  It bookmarks that page too, through the button in the tab strip once the page has
  reported its own title, so the row carries the captured title rather than the
  host: "Opens in Browser", hinted with the host, verb drawn, and Enter leaves the
  palette on `#/browser?url=…` with the Browser loading that page again. That passed
  on Windows at `f563a03` (CI run 42538267049).
