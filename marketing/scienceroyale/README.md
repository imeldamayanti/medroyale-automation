# marketing-scienceroyale

A reusable kit for making a video **exactly like** the MedRoyale app-flow video (56.75s, 9:16, phone mockup, step captions, British VO, beat bed, SFX, tier climb, card burst, logo end), but with **different content**.

The first target is ScienceRoyale at 9:16 (1080x1920). Nothing has been generated or rendered yet.

## Files

| File | What it is |
|---|---|
| `PLAN.md` | Step-by-step pipeline, from inputs to final render. Follow it in order. |
| `FLOW.md` | The beat sheet: every step with its time window, screen, action, caption and SFX. Lists every screen you must supply. |
| `SCRIPT.md` | VO lines and captions for people to read and edit, with the time budget per line. |
| `script.json` | Machine-readable copy of the script. `tools/gen_vo.py` reads it. Keep it in sync with `SCRIPT.md`. |
| `tools/gen_vo.py` | Generates the VO clips with ElevenLabs. Not run yet. |
| `.env` | `ELEVENLABS_API_KEY`, copied from the MedRoyale project. Never commit or print it. |
| `.env.example` | The env keys, with no values. |

The HyperFrames project itself goes into `project/` in Phase 1 of `PLAN.md`. It does not exist yet.

## Template

Source: `/Users/imelda/Documents/MedRoyale/videos/medroyale-flow-light-v6-web-desktop/`

It is the latest 9:16 version, and its camera is clamped so the phone is never cut off by the frame. Do not edit the template. Always copy it.

## Reusing this kit for another video

1. Copy this whole folder to a new name, for example `marketing-<brand>-<topic>`, without `project/`.
2. Edit `script.json` and `SCRIPT.md`, and collect the inputs listed in `FLOW.md`.
3. Follow `PLAN.md` from Phase 0.

The timing stays identical as long as every new VO line fits inside its `max_dur` (see `SCRIPT.md`). When that holds, the music bed, SFX and animation timeline can all be reused unchanged.
