# Changelog Generator Pro

[![CI](https://github.com/kasapdev/changelog-generator-pro/actions/workflows/ci.yml/badge.svg)](https://github.com/kasapdev/changelog-generator-pro/actions/workflows/ci.yml) [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE) ![Vanilla JS](https://img.shields.io/badge/Vanilla-JS-F7DF1E?logo=javascript&logoColor=black)

Build a `CHANGELOG.md` that follows the [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) spec — fast, private, and fully offline.

> A zero-dependency changelog editor. Add versions, categorize entries as Added / Changed / Deprecated / Removed / Fixed / Security, reorder and edit everything inline, and watch a live raw-Markdown preview stay perfectly in sync with what gets written to `CHANGELOG.md`. Nothing ever leaves your browser.

## Overview

Changelog Generator Pro runs entirely in the browser with no build step, no frameworks, and no network calls — open `index.html` from disk and it works. Each version is a card with an optional **Unreleased** flag, a version number, a date, and the six Keep a Changelog categories, each holding a reorderable list of bullet items. The preview pane on the right regenerates the exact Markdown that **Download .md** and **Copy Markdown** produce, live, on every edit.

## Features

- **Per-version entries** — version number, release date, and an **Unreleased** toggle (renders as `## [Unreleased]` with no version/date, per spec).
- **Six standard categories per version** — Added, Changed, Deprecated, Removed, Fixed, Security — each with its own color-coded section and item count badge.
- **Reorder, edit, and delete at both levels** — move a whole version up/down or delete it; move an individual item up/down within its category, edit it inline, or remove it.
- **Live Markdown preview** — regenerates on every keystroke, exactly matching Keep a Changelog formatting (`# Changelog` header, format/semver boilerplate, `## [version] - date` headings, `### Category` subheadings, `- item` bullets).
- **Copy Markdown** to clipboard or **Download** as `CHANGELOG.md`.
- **Project name field** — personalizes the generated header line.
- **Autosave to `localStorage`** as you type, and an explicit **Clear all** action (with confirmation) to start over.
- **Seeded example** on first run (an empty Unreleased section plus a sample `1.0.0` entry) so the tool is immediately useful, not a blank page.
- **Dark & light themes**, fully responsive down to 360px, accessible, and keyboard-driven.

## Installation

No dependencies, no build step.

```bash
git clone https://github.com/kasapdev/changelog-generator-pro.git
cd changelog-generator-pro
```

Then simply open `index.html` in any modern browser (double-click it, or `file://` it). That's it.

## Usage

1. Set your **project name** in the toolbar.
2. Click **Add version** to create a new version card — check **Unreleased** for a version-less section at the top, or fill in a version number and date.
3. Within each category, type an item and press <kbd>Enter</kbd> (or click **Add**) to add it; use the arrow buttons to reorder, the pencil to edit inline, and the × to delete.
4. Use the up/down arrows on a version card to reorder releases, or the trash icon to delete one.
5. **Copy Markdown** or **Download .md** whenever you're ready — the preview always matches exactly what you'll get.

## Keyboard Shortcuts

| Action                | Shortcut                             |
| ----------------------- | ------------------------------------- |
| Add version                | <kbd>Ctrl/⌘</kbd> + <kbd>Enter</kbd> |
| Download CHANGELOG.md        | <kbd>Ctrl/⌘</kbd> + <kbd>S</kbd>    |
| Show shortcuts help            | <kbd>?</kbd>                       |
| Close dialog                    | <kbd>Esc</kbd>                     |

## Screenshots

> _Screenshots coming soon._

## Roadmap

- [ ] Import an existing `CHANGELOG.md` and parse it back into editable entries
- [ ] Drag-and-drop reordering (in addition to the up/down buttons)
- [ ] Per-category collapse/expand for long changelogs
- [ ] Rendered (HTML) Markdown preview alongside the raw text view
- [ ] Git tag / commit message import to pre-fill entries

## License

MIT Licensed.

---

## Part of the kasapdev Tools Suite

One of 45+ zero-dependency vanilla JS tools, all free and open source — [see the full list](https://github.com/kasapdev/kasapdev).
