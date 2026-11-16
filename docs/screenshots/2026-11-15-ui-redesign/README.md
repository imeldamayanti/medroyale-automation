# UI redesign screenshots (2026-11-15)

Each screen at 1440x900 (`-1440.png`) and 1024x768 (`-1024.png`). At 1024 the sidebar collapses to icons. Data is the mock seed. PNGs are gitignored; only this file is tracked.

| File | What changed |
| --- | --- |
| 01-login | Logo on a blue tile, "Continue as Aamir / Imelda", disabled "Continue with Google · coming soon", one card on the grey page. |
| 02-board | Five summary cards with the real count (click = filter, selected = blue outline), columns in grey lanes, reel cards with cover, players, hook, status chip, UK then WITA time. No delta chips: the data has no last-week counts. |
| 03-drop-video | Two cards: drop zone with upload icon plus episode field, then the two style choices as selectable cards; loading state on Start. |
| 04-wizard-hook | Breadcrumb Home > Board > title, stepper, hook options as selectable cards, own-hook card, warnings as banners with icons. |
| 05-wizard-first-frame | Player in a card on the left, hook colour and actions as stacked cards on the right, safe-zone toggle under the player. |
| 06-wizard-edit | Player card on the left; AI log, corrections, questions, captions, trim, ask, export as stacked cards; correct/wrong shown with icon + label. |
| 07-wizard-schedule | Date, caption and trial-reel option as cards; approved state is read-only text. |
| 08-calendar | "Timeline" card with month pill, day tabs with post counts, and each post as a grey bar (avatars, hook, UK/WITA time, status chip). |
| 09-recap | Week tabs, four summary cards (Posts, Total views, Median 3 s retention, Best hook), reel table in a card. |
| 10-styles | Same content in cards; correct/wrong answer colours as chips with icon + label. |
| 11-weekly-plan | New screen: week pill with previous/next and a Go to date field (any day jumps to its week), four summary cards, an (i) button on every card and column that explains the term in plain UK English, and a table of the 4 picked Full reels (a Preview picture of the reel, post time UK then WITA, Top / Mid / Weak tier chip, video swap, views, 3 s retention bar, editable hook with rule check, grades on screen), then Write to Notion with a confirm step and a result table. Shown here in sample-data mode (no Notion token), so the banner explains it and the write button is disabled. |

Not captured: the "AI is watching" step (needs the engine running) and the Memory screen (future ticket T26, not built).
