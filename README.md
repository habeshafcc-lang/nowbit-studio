# NowBit Studio

Production code for **NowBit — The Business Behind Everything** (YouTube Shorts, 1080×1920, 30 fps).

Zero-budget pipeline: Remotion (composition, typography, motion graphics, render), Three.js via `@remotion/three` (light real-time 3D), Blender Cycles CPU (pre-rendered hero objects), FFmpeg (audio + encode). No paid APIs.

## Layout
- `src/components/` reusable building blocks (typography, charts, 3D helpers)
- `src/kit3d/` toy-style 3D characters, props, lights and camera (used by `src/v002`)
- `src/v002/` Costco Short; `audio/v002/` its narration cut, score and mix
- `tools/` contact sheets and font conversion
- `src/scenes/` scene components per video
- `blender/` procedural Blender scripts (e.g. `diamond.py`, `render_dispersion.sh`)
- `public/hdri/` CC0 HDRIs from Poly Haven
- `public/renders/` pre-rendered sequences (git-ignored; regenerate with the Blender scripts)
- `videos/NNN-slug/` script, sources, credits and publishing package per video

## Commands
```bash
npm i
export REMOTION_CHROME=/usr/bin/google-chrome   # optional: use a local Chrome
npx remotion studio                              # preview
npx remotion render <CompositionId> out/x.mp4 --codec=h264 --crf=18
./blender/render_dispersion.sh diamond_hero 96 30 48   # diamond loop with real dispersion
```

## Rules
- Never commit API keys, credentials or secrets.
- Every third-party asset is logged in the video's `credits.md` with source and licence.
- Every factual claim is logged in the video's `sources.md`.
