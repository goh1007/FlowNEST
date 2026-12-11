# English UI Implementation Plan

> **For agentic workers:** Implement this plan in the current session.

**Goal:** Make English the default interface language without altering existing user-created content.

**Architecture:** Translate product copy in the React UI and Electron shell. Keep data fields language neutral. Add a small locale module for shared formatting and the future settings control; do not add the settings page in this change.

**Tech Stack:** React 19, Vite, Electron.

**Spec:** User approved an English default in the existing app and a later Chinese toggle in the future user/settings page.

## Tasks

- [x] Add English locale helpers for dates and durations.
- [x] Translate workspace, Recovery, focus, dialogs, resource forms, previews, tray, and notification copy.
- [x] Make new demo data English while preserving all persisted task names, notes, resources, and sessions.
- [x] Build and test; inspect the workspace, focus, and Recovery pages in the desktop window.

## Boundaries

- Existing local data and imported backups are never auto-translated.
- The language switch and user/settings page are deferred to the user's later design discussion.
