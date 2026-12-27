# 002 — Why Costco Refuses to Raise the Price of Its $1.50 Hot Dog
67.4 s Short, 1080×1920, 30 fps. Compositions: `V002-Costco` (video), `V002-Cover` (thumbnail; rebuild steps in `publish.md`).

- `script.md` final narration · `storyboard.md` shot list · `sources.md` every claim · `credits.md` assets · `publish.md` title, description, tags

## Rebuild
```bash
export REMOTION_CHROME=/usr/bin/google-chrome
python audio/v002/build_narration.py   # raw takes -> voice.wav + src/v002/timeline.json (word timings, mouth shapes)
python audio/v002/build_score.py       # music + SFX, timed from timeline.json
audio/v002/mix.sh                      # ducking, -14 LUFS
npx remotion render V002-Costco out/v002.mp4 --crf=15 --gl=swangle
```
Python needs numpy, scipy and faster-whisper. Narration audio stays out of git (`public/audio/` is ignored).

## Swap the narration
Replace the takes in `public/audio/v002/raw/`, transcribe them to word JSON, update the cut times in `EDL` (top of `build_narration.py`), then rerun the steps above. Shots, captions, lip movement, music hits and sound effects all follow `timeline.json`.
