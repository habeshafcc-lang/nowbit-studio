# 004 The Tape (NowBit Stories, fiction)
Rebuild: raw voice takes from `/mnt/project-files/videos/004-the-tape/audio_source/` → `public/audio/v004/raw/`, then
```
python audio/v004/build_narration.py   # voice.wav + src/v004/timeline.json
python audio/v004/build_score.py && bash audio/v004/mix.sh
REMOTION_CHROME=/usr/bin/google-chrome npx remotion render V004-Tape out.mp4 --gl=swangle
npx remotion still V004-Cover cover.png --gl=swangle --scale=2
```
The house scene (`Night` in `src/v004/set.tsx`) is one function of real time T. The tape is the same function with T running down, so the reverse is exact.
