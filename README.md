# MedRoyale Web Editor

Internal web tool: Imelda or Aamir drops a raw 1v1 "Medic vs medics" video, the AI suggests hooks and edits it on a locked HyperFrames style (Blue or Black), they approve, and it posts to @medroyaleuk as a trial reel. Results come back to Google Sheets for a weekly recap.

**Imelda leaves MedRoyale at the end of December 2026. Aamir: start with [HANDOVER.md](HANDOVER.md).** Developers: [docs/HANDOVER.md](docs/HANDOVER.md).

Plan: [docs/plan/2026-11-09-website-automation-plan.md](docs/plan/2026-11-09-website-automation-plan.md) (copy of `../website-automation/docs/…`)
Architecture: [ARCHITECTURE.md](ARCHITECTURE.md)

## Run

```bash
pnpm install
pnpm dev        # http://localhost:5180
pnpm test
pnpm build
```

Optional sample media for the prototype (copied, never committed): `bash scripts/copy-samples.sh`

## Who owns which account

| Account | Owner |
| --- | --- |
| GitHub repo + Actions | Imelda |
| Cloudflare (Pages + Worker) | Imelda |
| Google Cloud service account (project "Imperium") | Imelda |
| Meta app + Instagram token | Imelda |
| Claude (Team seat) | Imelda |
| Google Sheet + Drive files | MedRoyale office account |

Continuing this project needs Imelda's permission. Secrets live in GitHub Secrets and Worker secrets, never in this repo.

## Status

- See docs/HANDOVER.md → Current state and Next tasks.
