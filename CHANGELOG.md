# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.1] - 2026-09-06

### Fixed

- Inline item editing (`js/app.js`, `startEditItem`): pressing <kbd>Esc</kbd> to cancel an edit called `input.remove()` on the still-focused input, which fires a native `blur` event and re-triggered the `commit()` handler — so "cancel" silently saved the in-progress edit instead of discarding it. The same re-entrancy could also cause a second, spurious `commit()` call after `Enter` (since re-rendering the item list also detaches the focused input and fires `blur`), which could delete an unrelated item when the edit was committed as empty. Added a `done` guard so only the first of `commit()`/`cancel()` takes effect.
