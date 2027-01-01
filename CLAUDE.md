# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Keeper is an Electron + React desktop app for storing user credentials with client-side encryption. There is no server/backend — each user account's data lives in its own encrypted file on disk.

## Commands

Requires Node >= 20.

```
npm install                # install deps
npm run electron-dev       # dev mode: React dev server + Electron, hot reload
npm start                  # React dev server only, no Electron shell
npm test                   # Jest tests (watch mode locally; CI=true npm test for one non-interactive run)
npm run build              # production React build into build/
npm run electron-pack      # full executable build (electron-builder) — 5-10 min
```

Run a single test file: `npx react-scripts test <path-to-test-file>`.

Dev/build scripts depend on `rsync` being installed (not preinstalled on Windows).

## Architecture

**Process split.** All privileged work — filesystem access, encryption, password hashing, native dialogs — happens in the Electron main process. The React renderer never touches disk directly; it always goes through a fixed set of named IPC channels, request/response style, normalized to a `{success, data}` / `{success, error}` shape.

**Auth & encryption.** Each user account has an encryption key, verified against a stored hash before any of that user's data can be accessed. The actual credential/folder data is symmetrically encrypted at rest, per account, and only ever decrypted in memory in the main process once the key is confirmed — the renderer never sees the raw key or the ciphertext. Rotating a user's encryption key snapshots their data, re-encrypts it under the new key, and rolls back on failure.

**Data layer.** A small generic CRUD layer underlies per-entity domain services (users, folders, credentials); these services are stateless per call, since a single request could be operating on a different user's file than the last. Proxy objects translate between raw stored records and the field-definition arrays consumed by generic create/edit/view form components, including support for arbitrary user-defined custom fields on credentials.

## Scratch / temporary files

Any throwaway script, driver, fixture, log, or screenshot produced while working in this repo — ad-hoc Node snippets, Playwright driver scripts, exported/imported test data snapshots, etc. — must be created under the git-ignored `temp/` folder at the repo root (already in `.gitignore`), never as loose files elsewhere in the tree. This keeps `git status`/staging clean of session-local cruft. Delete what you no longer need when done; `temp/` is not a place to accumulate history.

## Testing the UI end-to-end (Electron + Playwright)

For changes that need to be verified as actually rendered/working (not just unit-tested), drive the real Electron app with Playwright's `_electron` module — it ships inside `playwright-core`, already a transitive dependency here, so no install is needed. The recipe below is verified against this repo's exact setup (Electron ^28, `playwright-core` 1.66.1, macOS); re-verify anything version-sensitive if those change.

**Launch:**
1. Make sure the React dev server is already running on `:3000` first — `electron/main.js` loads `http://localhost:3000` directly in dev mode with no retry/wait logic, so Electron will fail to load if the server isn't up yet.
2. Launch Electron directly via `playwright-core`'s `_electron.launch({ executablePath, args: [projectRoot] })`, where `executablePath` is the platform Electron binary under `node_modules/electron/dist/...` (e.g. `dist/Electron.app/Contents/MacOS/Electron` on macOS). This is equivalent to running `electron .`, which is what makes `electron-is-dev` resolve to dev mode.

**Finding the right window:** immediately after launch, log `app.windows().map(w => w.url())` and pick the window by URL match (`.find(w => w.url().includes('localhost:3000'))`) — never assume `firstWindow()` is the app. `electron/main.js` unconditionally calls `mainWindow.webContents.openDevTools()` in dev mode, which shows up as its own `devtools://...` entry in `windows()`; blindly taking the first window can grab that one instead and produce confusing failures (e.g. a screenshot erroring with "0 width").

**Driving it:** use standard `page`-level Playwright locators (`page.getByText(...)`, `page.getByRole(...)`, `page.locator(...).click()/.fill()`) — they auto-wait and auto-retry, so prefer them over `page.waitForTimeout()` blind sleeps and over manual `page.evaluate(() => document.querySelector(...).click())`. The latter pattern exists to work around apps that render into a layered `BrowserView` (coordinates resolve to the wrong layer); this app is a plain `BrowserWindow`, so normal locators work directly.

**Do not rely on `electronApplication.evaluate()`** (for reaching main-process APIs like `BrowserWindow`/`app`) — verified broken in this environment: the callback's implicit first argument arrives as an empty object instead of the `electron` namespace, even in a minimal fixture with no app code involved, most likely because only `playwright-core` (driver-only) is installed rather than the full `playwright` package. Everything needed for UI verification — waiting, clicking, reading text, screenshotting — is achievable at the `page` level without it. If main-process introspection is ever genuinely needed, install the full `playwright` package first and re-verify this.

**Cleanup:** `electronApplication.close()` can leave the Electron process tree (main + helper processes) running even after it resolves. Wrap driver scripts in a hard external timeout, call `process.exit(0)` right after `close()`, and check for (and kill) leftover `Electron`/`Electron Helper` processes as a safety net, especially in a background/CI run.

**Test data:** interact only through a disposable, clearly-labeled dev account — never real vault data. Clean up any folders/credentials created during a verification run.
