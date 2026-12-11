# FlowNEST Desktop Frontend Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deliver an interactive Windows desktop sized FlowNEST frontend for Project → Task → Step, focus sessions, Recovery, and recoverable deletion.

**Architecture:** Keep the existing Vite/React project and localStorage. Normalize legacy v1 data in place so existing browser content remains. Use a single app state with focused model helpers; implement panels and dialogs as React components. Wrap the built frontend in an Electron Windows shell for tray behavior; retain browser preview for VS Code development.

**Tech Stack:** React 19, Vite 6, lucide-react, CSS, localStorage, Electron.

**Spec:** `DESIGN_SPEC_ZH.md`

## Global Constraints

- Desktop target: Windows; browser preview is the current delivery surface.
- Colors: black text, white surfaces, gray regions, green buttons and accents; no other accent hues.
- Three icons only in leftmost rail. Task-only Recovery stays on the right of the board.
- Preserve existing localStorage data and provide JSON export.

## Review Focus

- Existing v1 data loads without losing notes, sessions, or resources.
- All Steps complete gives Task status 已完成; linked saved sessions can yield 进行中.
- Completed Steps sort to bottom; checking/unchecking does not lose the Step.
- Ending focus without saving text leaves a pending record; completed record requires summary.
- Deleted Project/Task stays recoverable with associated content.

---

### Task 1: Model and data migration

**Files:** `src/model.js`, `src/model.test.js`

- [ ] Add normalization of v1 data and pure selectors for Task/Project status.
- [ ] Add focus session pending/save/link helpers and Project/Task trash helpers.
- [ ] Test status, migration, pending records, and recovery.

### Task 2: Project board and Recovery

**Files:** `src/main.jsx`, `src/style.css`

- [ ] Replace legacy workspace with three-icon rail, Project sidebar, horizontal Task columns, fixed resizable Recovery.
- [ ] Implement Project and Task creation, rename, ordering, menus, delete, and Task selection.
- [ ] Implement Step create/check/detail and Task Recovery notes/resources/next action.
- [ ] Check key flows in a browser-sized preview.

### Task 3: Focus and records

**Files:** `src/main.jsx`, `src/style.css`

- [ ] Add countdown and count-up with 25-minute default, 5–180-minute saved setting, pause/resume, and Task/Step picker.
- [ ] Add required summary, optional next action, pending records, record list, and later relinking.
- [ ] Check countdown and pending states, including reload persistence.

### Task 4: Trash, visual finish, verification

**Files:** `src/main.jsx`, `src/style.css`, `README.md`

- [ ] Add mixed chronological Trash and orphan Task view with read-only previews and restore/delete flows.
- [ ] Apply constrained palette and check visual hierarchy at desktop width.
- [ ] Run model tests, Vite build, and interactive smoke check; document browser versus desktop packaging limits.

### Task 5: Windows shell

**Files:** `electron/main.cjs`, `electron/preload.cjs`, `package.json`, `vite.config.js`, `README.md`

- [ ] Add Electron window that hides to tray on × and truly quits from tray menu.
- [ ] On true quit, persist a paused active session; on timer completion while hidden, notify and reopen the pending form from the notification.
- [ ] Package or otherwise deliver a runnable Windows desktop build, then verify it starts.
