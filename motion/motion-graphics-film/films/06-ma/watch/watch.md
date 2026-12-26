# 06-ma

"ma" in six tones is a ghost, a mother, "but", a grave, a horse and a rice seedling; then all six sit in a grid.

Look at `watch.webp` first: frames every 0.125 s, read left to right, with their sound underneath. `film.mp4` is a small copy that plays. How it was made: `../../../references/films.md`.

- Copy measured here: 1920x1080, 30 fps, 5.00 s, with sound
- Sudden changes (cuts, flashes, very fast moves; marked "cut" on the picture): 0.63, 1.23, 1.83, 2.43, 3.03
- Sound hits: 0.30, 0.59, 0.90, 1.25, 1.50, 1.79, 2.10, 2.40, 2.70, 3.30, 3.60, 3.90, 4.20

| From (s) | Main colours, by area | Movement | Loudness | Hits |
|---|---|---|---|---|
| 0.0 | #120a28 68% #ece7f8 17% #3e3753 7% #b4aec3 5% #726c85 4% | moving (2.0) | -13 dB | 0.30 |
| 0.5 | #fa3b68 75% #f8ead7 17% #ee667f 4% | moving (3.8) | -11 dB | 0.59 0.90 |
| 1.0 | #1d3bf9 57% #f8df05 18% #e53c78 10% #7d42b7 9% #a6a17a 6% | slow (1.3) | -12 dB | 1.25 |
| 1.5 | #1b3bf9 74% #f9e104 16% #6c7698 5% #c1b745 4% | still (0.2) | -11 dB | 1.50 1.79 |
| 2.0 | #1c2d28 61% #0b1714 22% #c3d1bd 11% #94a595 5% | slow (1.3) | -12 dB | 2.10 2.40 |
| 2.5 | #fa7701 74% #290701 18% #b65408 4% | fast (5.3) | -14 dB | 2.70 |
| 3.0 | #c3eb6a 52% #095a2f 28% #8dd5ec 15% #5f9e4e 5% | fast (8.9) | -11 dB | 3.30 |
| 3.5 | #ece7e0 35% #ee642e 24% #b6d160 17% #363924 16% #2a45e7 8% | fast (22.2) | -12 dB | 3.60 3.90 |
| 4.0 | #eeeae3 32% #252a2d 24% #f06436 18% #a5b180 17% #2240f0 8% | slow (1.3) | -11 dB | 4.20 |
| 4.5 | #eeeae3 33% #282d30 26% #ef6136 18% #acb87b 15% #2340f1 8% | slow (1.1) | -18 dB |  |

Measured by `kit/read_film.py`. Movement is the middle value of the change in brightness between frames (0 to 255). Hits are sudden rises in the sound, so soft or bowed notes can be missed.
