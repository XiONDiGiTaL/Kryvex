# Wizard capture: Kryvex 0.9.6

Recorded 2026-12-04T20:10:32.667Z by `pnpm verify:self-update --wizard --archive`.

| Field | Value |
| --- | --- |
| Installer | `Kryvex-Setup-0.9.6-x64.exe` |
| Installer version | 0.9.6 |
| Pages | 3 |
| Exit code | 0 |
| Mode | started by the harness |

| # | Page | Text on the page |
| --- | --- | --- |
| 1 | [Choose Installation Options](pages/01-Choose%20Installation%20Options.png) | Who should this application be installed for? · Please select whether you wish to make this software available to all users or just yourself · There is already a per-user installation.(C:\Kryvex) Will reinstall/upgrade. |
| 2 | [Installing](pages/02-Installing.png) | Please wait while Kryvex is being installed. · Kryvex 0.9.6 |
| 3 | [Completing Kryvex Setup](pages/03-Completing%20Kryvex%20Setup.png) | Kryvex has been installed on your computer. Click Finish to close Setup. |

The wizard is a native Windows dialog, so these pages cannot appear in a CDP
screenshot of the shell. They are read from the dialog's own controls in visual
order, and the installer's exit code comes from a process handle opened while it
was alive.

## Checks from the run

- PASS the wizard showed more than one page, 3 pages: Choose Installation Options → Installing → Completing Kryvex Setup
- PASS the installer exited 0, exit code 0
- PASS the wizard opened an install progress page, "Installing"
- PASS the install page ran instead of being skipped, 18258 ms between "Installing" and "Completing Kryvex Setup"
- PASS the wizard reached its finish page, "Completing Kryvex Setup"
- PASS every page was photographed, 3/3 pages
