# NowBit Studio — notes for Claude
- Zero budget: no paid APIs or assets. Free tools only (Remotion, Three.js, Blender, FFmpeg, Audacity).
- Shorts are 1080×1920, 30 fps, 55–75 s. Keep captions out of the bottom ~20% (YouTube UI).
- Hero glass/gem objects: Blender Cycles (Three.js transmission looks plastic). Pre-render loops; do camera moves in Remotion.
- Remotion can't download its headless Chrome in the cloud workspace: set REMOTION_CHROME=/usr/bin/google-chrome.
- Ubuntu's Blender build has no OpenImageDenoise: use more samples instead of denoising.
- Log every claim in `videos/*/sources.md` and every asset in `videos/*/credits.md`. Never commit secrets.
- 3D character Shorts: reuse `src/kit3d` (characters, props, camera, lights) and follow `src/v002`. Shots, captions, lip movement and sound all read `timeline.json`. Render with `--gl=swangle`. The camera kit lifts the subject above the YouTube UI, so check framing with `node tools/sheet.mjs <CompositionId> out.jpg 0.36 7 <frame,frame,...>`.
- Thumbnails: export kit3d models with `tools/export-glb.mjs`, path-trace in Cycles (`blender/costco_thumb.py`, using the `bpy` wheel because it has the denoiser), then add type in a Remotion still. YouTube recommends 2160×3840 for Shorts.
