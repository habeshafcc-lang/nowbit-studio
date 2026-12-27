#!/bin/bash
# voice + ducked music + sfx -> -14 LUFS, true peak -1.2 dB (two-pass, linear)
set -e; cd "$(dirname "$0")/../../public/audio/v002"
G="[0:a]aformat=channel_layouts=stereo,volume=1.9,asplit=2[v][k];[1:a]equalizer=f=2200:t=q:w=1:g=-4,volume=0.52[m];[m][k]sidechaincompress=threshold=0.035:ratio=5:attack=15:release=260[md];[2:a]volume=0.62[s];[v][md][s]amix=inputs=3:normalize=0:duration=first,alimiter=limit=0.89:attack=3:release=60:level=0"
M=$(ffmpeg -hide_banner -i voice.wav -i music.wav -i sfx.wav -filter_complex "$G,loudnorm=I=-14:TP=-1.2:LRA=11:print_format=json" -f null - 2>&1 | sed -n '/^{/,/^}/p')
g(){ echo "$M" | grep "\"$1\"" | sed 's/.*: "\(.*\)".*/\1/'; }
ffmpeg -v error -y -i voice.wav -i music.wav -i sfx.wav -filter_complex "$G,loudnorm=I=-14:TP=-1.2:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true" -ar 48000 mix.wav
ffmpeg -hide_banner -i mix.wav -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2
