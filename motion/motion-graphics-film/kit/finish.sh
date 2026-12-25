#!/usr/bin/env bash
# Frames + sound -> mp4 with level sound.   finish.sh "frames/%04d.png" a.wav out.mp4 [fps=30] [seconds=5] [crf=16]   (film grain makes big files: use 21 or so)
set -euo pipefail
FR=$1; WAV=$2; OUT=$3; FPS=${4:-30}; SEC=${5:-5}; CRF=${6:-16}
# loudness is measured first, then corrected in one linear pass, so hits keep their punch
M=$(ffmpeg -hide_banner -nostats -i "$WAV" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
v(){ python3 -c 'import json,sys;print(json.loads(sys.argv[1])[sys.argv[2]])' "$M" "$1"; }
ffmpeg -v error -y -framerate "$FPS" -i "$FR" -i "$WAV" -t "$SEC" -af "loudnorm=I=-14:TP=-1.5:LRA=11:linear=true:measured_I=$(v input_i):measured_TP=$(v input_tp):measured_LRA=$(v input_lra):measured_thresh=$(v input_thresh)" \
  -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -preset slow -crf "$CRF" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -ar 48000 -movflags +faststart "$OUT"
