# FlowNEST desktop account, settings, reminders, and floating window

## Intent and scope

FlowNEST is a Windows desktop tool for students resuming complex coursework after interruptions. This design adds a credible local account prototype, a compact settings dialog, task due reminders, a rest phase, and a floating window. The current Electron application and its Project → Task → Step, focus, notes, resources, and Recovery model remain the base.

This is a working **local prototype**. It has no server, email delivery, real identity verification, or cross-device sync. The interface must say so wherever a user might mistake a local account for a cloud account. Do not collect or display the example personal email from the reference screenshots.

## Decisions and approaches

The user chose an interactive Electron prototype over a screen-only simulation. A browser popup cannot reliably remain above Word and other Windows apps, while Electron can provide a separate always-on-top window. Keep one application codebase and multiple Electron windows. The main process coordinates time and notifications; React renders the main app and widget. Keep account data local until a later backend phase.

Do not duplicate the app into English and Chinese copies. Use shared interface strings so settings, dialogs, widget, tray, and system notifications switch consistently. Keep user-authored project names, notes, resources, and focus summaries untouched when changing language.

## Sign-in and account data

- When no session is active, show a dedicated FlowNEST welcome screen with **email sign-in only**. It has links to register and reset password. There is no guest entry, Google sign-in, other sign-in choices, or proxy control. Closing this screen closes/hides the app; it never bypasses sign-in.
- Register with email and password. The initial nickname is the part of the email before `@`; both nickname and email can later be edited. Sign-in checks the locally registered prototype credentials and stays signed in across launches until explicit sign-out. The welcome, sign-in, and register screens are English even if a prior account used Chinese.
- Each local prototype account has its own stable ID and isolated workspace, settings, pending records, and local resources. Editing an email never moves or loses that workspace. The first registered local account receives the existing `flownest.v1` workspace and file references. Later accounts start with empty workspaces. Migration runs once and preserves a recoverable copy of old data until verified.
- Do not store a plaintext password. Local password verification is only a demo convenience, not secure online authentication. Label the account UI clearly: “Local prototype account. Cloud sync is not available yet.” Do not show a false sync status.
- “Forgot password” opens an explanation that password reset will become available after the account service is connected. It neither sends email nor claims that it did.
- Sign-out ends any active focus session immediately as a pending record, ends a break, closes the floating window, and returns to welcome. The pending record belongs to that account and can be completed at its next sign-in. Other account data is never shown while signed out or signed into a different account.

## Navigation and settings dialog

- Place a person icon at the bottom of the existing narrow left rail. Before sign-in the rail is inaccessible. After sign-in it opens a large, two-pane settings dialog over the current page; closing returns to that page.
- The settings sidebar has exactly five sections: **Account, Reminders & notifications, Appearance, Language, About**. It excludes premium membership, modules, smart lists, date/time, network proxy, integrations, collaboration, sticky notes, keyboard shortcuts, and wallpaper/background gallery from the TickTick references.
- Account shows a simple initials avatar, nickname, email, “Edit profile,” the explicit local-prototype message, and “Sign out.” Edit profile changes nickname and email only.
- Reminders & notifications contains separate controls for Task due notifications and focus/break completion notifications, plus sound on/off and volume. It does not offer a sound library or user-uploaded audio.
- Appearance offers Light and Dark modes and five accent choices: green `#237A50` (default), blue `#315EAA`, teal `#087A78`, purple `#7654A3`, amber `#9A5B18`. Accent changes buttons, selected states, and restrained highlights; surfaces stay neutral. Dark mode uses paired lighter accents and readable foreground colors rather than reusing the same hex values unchanged. Project-specific colors remain separate from the app accent.
- Language offers English and 中文. English is the default. Changing language updates all product copy immediately, including widget and Electron shell copy where possible. User content is never translated. Date and clock formatting follow Windows regional settings; there is no separate date/time settings section.
- About shows the app name/version and a short, accurate explanation of local storage and current prototype limits.

## Task due date and reminder

- A Task may have an optional due **date**. No due date on Project or Step. The Task column menu and Task context expose “Set due date”; a compact date label appears by the Task heading without crowding Step cards.
- When a date is set, one reminder is scheduled. If the user skips reminder customization, the default is **9:00 AM on the due date**, using the computer's local time. The user may choose any earlier date and clock time for that Task; the due date itself remains date-only.
- Task due notifications use a distinct short sound from focus/break completion. A completed Task has no upcoming due reminder. Changing or removing the due date updates/cancels the reminder. A reminder already in the past must not fire as a misleading late alert; overdue state remains visible in the app.
- If a Task is given today's due date after the default 9:00 AM reminder time has passed, show that the default reminder has passed and offer a later time today. Do not silently mark a notification as scheduled.
- The desktop process can notify while its main window is hidden in the Windows tray. Fully quitting the process stops live notifications; on return, the app reconciles missed due dates and shows overdue Tasks in-app. A click on a Task notification opens the corresponding Task/Recovery context.
- Proposed bundled sounds, subject to a final license/asset check at implementation: [Soft Bell Ding](https://pixabay.com/sound-effects/technology-soft-bell-ding-485895/) for focus and break completion; [Soft Notification](https://pixabay.com/sound-effects/film-special-effects-soft-notification-124468/) for Task due alerts. Both pages state the Pixabay Content License. Keep provenance in the repository.

## Focus, draft notes, and rest

- Before a session, the right pane keeps the existing overview and chronological focus-session list. **During active focus**, replace that pane with a large “This session” note editor. Each keystroke autosaves to the active session, including when the main window hides to tray.
- The existing end confirmation remains. At timer completion or manual end, show the focus-record dialog with the draft prefilled into required “What did you work on?”; the user may revise it. “Next action” remains optional, and task/step linking may occur after the session. The record can be saved or left pending. Closing the dialog is equivalent to leaving it pending.
- After the user saves or defers the record, calculate **actual active focus duration**, excluding pauses. If it exceeds 10 minutes, offer a small prompt with “Start break” and “Skip break.” The five-minute break starts only on “Start break.” At 10 minutes or less, return directly to the idle focus screen.
- Closing the focus-record dialog counts as deferring the record and follows the same break-prompt rule.
- Break mode has a five-minute countdown with Pause, Resume, and End break. During break, the right pane returns to overview and focus-session history. Focus and break completion play the shared completion sound when sound is enabled. The completion notice works when the main window is hidden to tray.
- A pending record remains associated with its local account. Sign-out during focus immediately ends it as pending and does not show a break prompt; sign-out during break ends the break.

## Floating window

- A compact floating-window icon appears at the top right of Projects, Focus timer, and Recovery. Clicking it **opens** a separate Windows window. Its own `×` closes it; the top-bar icon is not a close toggle. It starts closed at each launch.
- It is always above Word, browsers, and other normal windows, movable and resizable, with a remembered position/size. An in-window menu contains an opacity slider. The chosen opacity applies while the pointer is away; hovering restores full opacity so controls are readable. Buttons remain clickable, and blank/header space is draggable. Provide a visible way to reopen it if hidden behind a full-screen application.
- While focusing, it shows the active countdown/stopwatch and Pause/Resume (and a way to return to the full app for ending/recording). During break it shows the break countdown and Pause/Resume/End break. At other times it shows the last selected Task; if none has ever been selected, use the most recently changed Task.
- Task mode shows all Steps in an internally scrollable list. A Step checkbox marks it complete; completed Steps move to the bottom, matching the main board. Clicking the Task name opens a Project-grouped Task switcher **without search**. Choosing a Task updates the main window selection, and vice versa. The widget does not create/delete Tasks or Steps.
- The widget uses the selected account's language, theme, and workspace only. Sign-out closes it. All changes in either window update the other promptly.

## Layout and visual direction

Keep the current TickTick-inspired narrow icon rail, restrained white/gray surfaces, black text, and green default controls. The new person icon sits at the rail bottom. A settings dialog has a calm left list and a wider right detail pane; avoid adding decorative cards to every row. The most distinctive element remains FlowNEST's Recovery context, so account settings should be visually quiet. In dark mode, use near-neutral dark surfaces and clear separators, not a black page with neon accents.

```text
Main app: [rail + person at bottom] [current page / board / Recovery]
                                  [floating-window icon at top right]

Settings: [Account             | selected setting content          ]
          [Reminders           |                                   ]
          [Appearance          |                                   ]
          [Language            |                                   ]
          [About               |                                   ]

Widget:   [Task name v        menu  x]
          [unfinished Steps (scroll)]
          [completed Steps (scroll) ]
```

## Verification and practical limits

- Verify one-time legacy migration, two-account isolation, local sign-in persistence, sign-out behavior, and that no files cross account boundaries.
- Migrate both the `flownest.v1` workspace data and its IndexedDB file bytes; later accounts must begin empty rather than receive the app's seeded example data.
- Verify English/Chinese on every main page, dialog, widget state, tray label, and notification. Existing Chinese user content must remain as entered.
- Verify due reminder default/custom time, editing/canceling/completing Task, focus draft recovery, pause-excluded duration, break prompt timing, and widget sync while the main window is hidden.
- Test light/dark themes and all five accents for text and control contrast. Test widget dragging/resizing and hover opacity above Word/browser windows.
- No real cloud sync, email reset, or secure remote identity in this phase. Fully quitting the desktop process cannot produce live reminders without an OS scheduler or backend; the interface must not claim otherwise.
