rm -rf s; node render.cjs $1 s && ffmpeg -v error -y -pattern_type glob -i 's/*.png' -vf "scale=480:-1,tile=5x${2:-6}:padding=6" -frames:v 1 sheet.png
