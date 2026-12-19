#!/bin/bash
# Mix narration + ducked music + sfx, master to -14 LUFS / -1 dBTP.
cd "$(dirname "$0")/../public/audio"
ffmpeg -y -loglevel error -i narration.wav -i music.wav -i sfx.wav -filter_complex "
[0:a]aformat=channel_layouts=stereo,adelay=0|0,apad=whole_dur=87.5[v];
[v]asplit=2[vmix][vkey];
[1:a]volume=0.32[m];
[m][vkey]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=350:makeup=1[md];
[2:a]volume=0.55[s];
[vmix][md][s]amix=inputs=3:normalize=0:duration=first,loudnorm=I=-14:TP=-1.2:LRA=9[out]" -map "[out]" -ar 48000 mix.wav
