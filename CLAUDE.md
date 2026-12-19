# NowBit Studio — notes for Claude
- Zero budget: no paid APIs or assets. Free tools only (Remotion, Three.js, Blender, FFmpeg, Audacity).
- Shorts are 1080×1920, 30 fps, 55–75 s. Keep captions out of the bottom ~20% (YouTube UI).
- Hero glass/gem objects: Blender Cycles (Three.js transmission looks plastic). Pre-render loops; do camera moves in Remotion.
- Remotion can't download its headless Chrome in the cloud workspace: set REMOTION_CHROME=/usr/bin/google-chrome.
- Ubuntu's Blender build has no OpenImageDenoise: use more samples instead of denoising.
- Log every claim in `videos/*/sources.md` and every asset in `videos/*/credits.md`. Never commit secrets.
