# Architecture

Not classic MVC. MVC fits one server-rendered app; this system runs in three places:

| Runtime | Folder | Job |
| --- | --- | --- |
| Browser SPA (Cloudflare Pages) | `apps/web` | All screens. Live preview and edit run here, since a HyperFrames composition is HTML. |
| API (Cloudflare Worker) | `apps/worker` | Google login + allowlist, Sheets/Drive access, triggering jobs. (T12) |
| Jobs (GitHub Actions) | `jobs/` | analyze, edit, frame, render, post (hourly), sync (daily). (T04, T11, T14–T20) |

## Shared contracts

`packages/contracts` (`@mr/contracts`) holds what all three runtimes must agree on: zod schemas and types (Video, Edl, Reel, Week), the video status machine, the hook no-repeat rule, and `overlayAt` (what is on screen at time t). One definition means a rule cannot drift between the browser preview and the final render.

## Web app: feature folders

`apps/web/src` is grouped by what the code does for the user, not by technical layer (a light Feature-Sliced layout):

- `app/`: shell, routes, design tokens
- `pages/`: one file per route
- `features/`: preview (9:16 player + overlay), wizard steps
- `components/`: small shared UI (Card, Chip, Button, StatusPill, Layout)
- `data/`: the `DataSource` port and its adapters
- `lib/`: pure helpers (time formatting)

Imports flow downward only: pages → features → components/lib → data/contracts.

## Ports and adapters

The UI talks only to the `DataSource` interface. T02 ships `MockDataSource` (in-memory seed); T12 adds `ApiDataSource` (Worker) without touching any screen. The Worker and the jobs use the same pattern for Google Sheets, Drive, Claude and Instagram, so swapping `CLAUDE_AUTH=oauth|api_key`, or moving off Sheets later, changes one adapter.

## Styles

`styles/` will hold the locked HyperFrames templates (Blue, Black). The AI only fills an EDL validated by `EdlSchema`; anything outside the schema is rejected.
