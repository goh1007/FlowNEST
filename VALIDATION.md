# Verification

- `npm test`: account isolation and legacy migration, file ownership, model operations, reminders, focus draft and break threshold, localization, and widget state.
- `npm run build`: Vite production build and service worker generation.
- Browser preview at a separate local origin: registered a test account, switched English ↔ Chinese, kept user-written Project and Task titles untranslated, started a stopwatch session, saved an in-session note, ended focus, and verified the note prefilled the record form. Checked the dark theme visually.
- Electron with a separate `.tmp/e2e-profile`: created an account, Project, Task, and Step. Opened the native floating window; the new Task and Step appeared there, and checking the Step in the widget updated the main board from 0/1 to 1/1. Opened the opacity slider.

Native reminder delivery at its scheduled time, sound playback, full drag/resize behavior, imported file preview, and multiple concurrent account windows have not been manually verified. The prototype has no cloud account service or device synchronization.
