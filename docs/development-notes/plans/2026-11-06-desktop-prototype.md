# FlowNEST Desktop Prototype Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Extend the existing Electron app with usable local accounts, settings, Task due reminders, focus drafts and breaks, and a Windows floating window.

**Architecture:** Keep the existing React/Vite workspace and data model. Introduce an account-specific persistence boundary around the existing state and IndexedDB files. Electron owns native windows, tray notices, and reminders; renderer windows exchange state through IPC. Existing main app remains the source of editing controls.

**Tech Stack:** React 19, Vite 6, Electron 41, Node built-in test runner, IndexedDB, localStorage.

**Spec:** `docs/development-notes/specs/2026-11-06-desktop-account-settings-design.md`

## Global Constraints

- Windows Electron app; an interactive **local prototype**, no cloud, email, or real identity verification.
- English default; Chinese optional after sign-in. User-authored content is never translated.
- Task due dates have no time; default reminder is 9:00 AM on the due date, with one custom earlier reminder allowed.
- Focus and break completion share one sound; Task due uses another.
- Accent colors: `#237A50`, `#315EAA`, `#087A78`, `#7654A3`, `#9A5B18`.
- Account data and local files must be isolated; the first local account receives legacy data exactly once.
- This folder has no Git metadata; do not create commits in this plan's execution.

## Review Focus

- Invalid email, short password, and duplicate email: reject registration without replacing existing data (Task 1 tests).
- Legacy workspace has a missing file blob: keep JSON and surface the missing attachment rather than discard the workspace (Task 1 tests).
- Due date is today after 9:00 AM: show a passed-default state and let the user pick a later time (Task 3 tests).
- Focus record dialog is closed after more than 10 active minutes: keep a pending record and then offer rest (Task 4 tests).
- Floating window closes or account signs out during active focus: timer data survives widget close, while sign-out ends the session as pending (Task 5 tests).

---

### Task 1: Local account and workspace boundary

**Files:**
- Create: `src/accountStore.js`, `src/accountStore.test.js`
- Modify: `src/main.jsx`, `src/fileStorage.js`, `src/fileStorage.test.js`, `src/model.js`

**Interfaces:**
- `registerLocalAccount(email, password)` returns `{id,email,nickname}` or throws on validation.
- `signInLocalAccount(email,password)` returns an account or throws.
- `getCurrentAccount()`, `setCurrentAccount(id|null)`, `getWorkspace(id)`, `saveWorkspace(id,data)` isolate state.
- `saveLocalFile(file,id,accountId)`, `getLocalFile(id,accountId)`, `deleteLocalFile(id,accountId)` isolate bytes.

- [ ] Write account tests for registration, duplicate/invalid input, session persistence, two-account separation, first-account legacy migration, and missing legacy file.
- [ ] Run `node --test src/accountStore.test.js src/fileStorage.test.js` and confirm the new assertions fail.
- [ ] Implement account storage, password verifier (salted WebCrypto PBKDF2, clearly local-only), one-time legacy migration, and per-account file ownership.
- [ ] Gate `App` behind welcome/sign-in/register screens; show English auth UI, keep signed-in state, and direct each account to its own data. Prevent sample seed for later accounts.
- [ ] Run account tests and `npm run build`; resolve failures.

### Task 2: Settings, localization, and themes

**Files:**
- Create: `src/SettingsDialog.jsx`, `src/strings.js`, `src/strings.test.js`
- Modify: `src/main.jsx`, `src/style.css`, `src/locale.js`, `electron/main.cjs`, `electron/preload.cjs`

**Interfaces:**
- `t(language,key,values?)` resolves English/Chinese UI copy.
- `SettingsDialog({account,settings,onAccountChange,onSettingsChange,onSignOut,onClose})` renders five sections.
- `flownestNative.setTheme(theme)` updates Electron native theme.

- [ ] Write string tests for both languages, substitutions, and fallback.
- [ ] Run `node --test src/strings.test.js` and confirm failure.
- [ ] Add person icon at rail bottom; implement Account, Reminders, Appearance, Language, About settings and edit profile/sign-out flows.
- [ ] Replace inline product copy across main pages and dialogs with shared strings; preserve user content and auth English.
- [ ] Add light/dark CSS tokens and five accent choices; native title bar/theme follows selection.
- [ ] Run tests and build; manually inspect main pages and dialog in both languages/themes.

### Task 3: Task due dates and notifications

**Files:**
- Create: `src/reminders.js`, `src/reminders.test.js`
- Modify: `src/model.js`, `src/main.jsx`, `src/style.css`, `electron/main.cjs`, `electron/preload.cjs`
- Add: `public/sounds/focus-complete.mp3`, `public/sounds/task-due.mp3`, `public/sounds/ATTRIBUTION.md`

**Interfaces:**
- `reminderAt(task,now)` returns future timestamp or `null` plus a passed-default state.
- `flownestNative.syncReminders(accountId,reminders,language,enabled)` schedules Electron notices.

- [ ] Write tests for 9:00 default, custom earlier time, today after 9:00, edits/removal, completed Task, and overdue reconciliation.
- [ ] Run reminder tests to verify failure.
- [ ] Add Task date/reminder controls and compact column label; add notification settings and distinct licensed sounds.
- [ ] Schedule/reconcile reminders in Electron while hidden to tray; clicking a notice opens the Task context.
- [ ] Run tests/build and manually validate a near-term custom reminder.

### Task 4: Focus draft and rest phase

**Files:**
- Create: `src/focusFlow.js`, `src/focusFlow.test.js`
- Modify: `src/model.js`, `src/main.jsx`, `src/style.css`, `electron/main.cjs`, `electron/preload.cjs`

**Interfaces:**
- `shouldOfferBreak(session)` is true only when actual active focus exceeds 600000 ms.
- `endFocus` preserves active note as pending record summary.
- Break state has `{started,accumulated,paused,duration:300000}` and pause/resume/end operations.

- [ ] Write tests for autosaved note, pending record after close, pause-excluded threshold, break delay until save/defer, and sign-out mid-focus.
- [ ] Run focus tests to verify failure.
- [ ] Swap focus right pane to an autosaved session note editor while active; prefill record form.
- [ ] Add post-record Start break/Skip break prompt and five-minute rest controls; restore overview during break/idle.
- [ ] Wire native completion notifications and sound preferences; run tests/build and manually test short and long sessions.

### Task 5: Native floating window and synchronization

**Files:**
- Create: `src/widget.jsx`, `src/widget.css`, `src/widgetState.js`, `src/widgetState.test.js`
- Modify: `electron/main.cjs`, `electron/preload.cjs`, `src/main.jsx`, `src/model.js`, `src/style.css`

**Interfaces:**
- `flownestNative.openWidget()`, `closeWidget()`, `publishWorkspace(accountId,data,selection)`, `onWorkspaceUpdate(handler)`.
- `widgetState` derives focus/break/idle Task view and Step order from the account workspace.

- [ ] Write tests for last-selected fallback, completed-Step order, account isolation, and timer/widget-close behavior.
- [ ] Run widget tests to verify failure.
- [ ] Create always-on-top resizable BrowserWindow with remembered bounds; add top-right launcher on Projects/Focus/Recovery.
- [ ] Render focus/break/Task modes, internal Step scrolling, Project-grouped Task picker without search, opacity slider and hover-full-opacity.
- [ ] Synchronize Step, selection, settings and timer actions through main/preload IPC; close widget on sign-out.
- [ ] Run tests/build; manually test above Word/browser, dragging, resizing, opacity and two-window updates.

### Task 6: End-to-end verification and launch

**Files:**
- Modify: `README.md`, `VALIDATION.md`, `package.json` test script if new suites need inclusion.

- [ ] Run `npm test` and `npm run build` on the completed app.
- [ ] Launch `npm run desktop`; verify first-account legacy data, second-account isolation, file preview, sign-out/pending record, language/theme changes, Task reminder, break, and widget.
- [ ] Record tested paths and remaining prototype limits in `VALIDATION.md`; update launch instructions in `README.md`.

