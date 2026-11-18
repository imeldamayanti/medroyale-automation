# Marketing videos

HyperFrames projects for MedRoyale and ScienceRoyale marketing. One folder per video.
Imported from `Documents/MedRoyale/videos/` on 2026-11-18; the old folders are in `Documents/MedRoyale/_archive/videos/`.

## Rules

- **One folder per video, versions are git tags.** Do not copy a folder to make `-v7`. Commit, then tag: `git tag flow-light@v7`.
- See an old version: `git show flow-light@v4:marketing/flow-light/index.html`, or `git worktree add /tmp/fl-v4 flow-light@v4`.
- **Git holds source only.** Renders, screen recordings, VO audio, frames and images stay on disk (see `.gitignore`). Final exports go to Google Drive.
- Secrets live in each project's `.env` (gitignored). Never commit a key.
- Render on this Mac (phase 1). Nobody else renders yet.

## Projects

| Folder | Versions (tags) | Came from |
|---|---|---|
| flow-light | v1–v6 | medroyale-flow-light, -v2, -v3-vo, -v4-vo, -v5-bg, -v6-web-desktop |
| flow-light-mobile | v1 | medroyale-flow-light-v6-web-mobile |
| iphone-hero | v1–v4 | iphone-hero, iphone-hero-render, iphone-hero-render-center, iphone-hero-leaderboard-b |
| card-rays | v1–v2 | medroyale-card-rays-16x9, medroyale-card-master-wide-rays |
| appstore-ad | v1 | medroyale-appstore-ad-28oct26 |
| appstore-header | v1 | medroyale-appstore-header |
| appstore-preview | v1 | medroyale-appstore-preview |
| notif-swipe-916 | v1 | medroyale-notif-swipe-916 |
| flow-7s | v1 | medroyale-flow-7s |
| motion | v1 | medroyale-motion |
| walkthrough-screen-only | v1 | medroyale-walkthrough-screen-only |
| flow-hero-6-taps | v1 | flow-hero-6-taps |
| hook-wk-oct26 | v1 | hook-wk-oct26 |
| scienceroyale | v1 | marketing-scienceroyale |

Older docs inside each project may still mention `videos/...` paths. Read them as the "Came from" column above.

`_notes/` holds the two working notes that sat loose in `videos/`.
