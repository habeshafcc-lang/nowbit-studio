#!/bin/bash
# Renders the diamond loop three times (R/G/B IOR) and merges them into a dispersion sequence.
# Usage: render_dispersion.sh <name> <samples> <tilt_deg> <loop_frames>
set -e
cd "$(dirname "$0")/.."
N=$1; S=${2:-96}; T=${3:-30}; L=${4:-48}
mkdir -p out/bl/$N public/renders/$N
for ior in 2.407 2.419 2.451; do
  blender -b -P blender/diamond.py -- out/bl/$N/ior${ior}_ $ior 100 $S 1 $L $T $L > out/bl/$N/log_$ior.txt 2>&1
done
python3 blender/merge_dispersion.py out/bl/$N public/renders/$N $L
echo DONE
