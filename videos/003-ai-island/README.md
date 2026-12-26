# 003: Why AI Companies Pay This Tiny Island Millions
60.0 s Short, 1080×1920, 30 fps. Compositions: `V003-Island` (video), `V003-Cover` (thumbnail), `IslandTest` (kit check).

- `research.md` competitor study and the 15 scored ideas · `script.md` · `storyboard.md` · `sources.md` · `credits.md` · `publish.md`

## Rebuild
```bash
export REMOTION_CHROME=/usr/bin/google-chrome
python audio/v003/build_narration.py   # raw take + word times -> voice.wav + src/v003/timeline.json
python audio/v003/build_score.py       # music + sound effects, timed from timeline.json
audio/v003/mix.sh                      # ducking, -14 LUFS
npx remotion render V003-Island out/v003.mp4 --crf=15 --gl=swangle --concurrency=4
```
Narration audio stays out of git. New reusable kit parts are in `src/kit3d/island.tsx`: sky, sea, island, palms, robots, living letters, goat, and a globe with real coastlines.
