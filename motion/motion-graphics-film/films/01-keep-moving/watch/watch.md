# 01-keep-moving

A dot stretches into a line, a square, a cube, then a spiral of cubes, and lands as the full stop of "Keep moving.".

Look at `watch.webp` first: frames every 0.125 s, read left to right, with their sound underneath. `film.mp4` is a small copy that plays. How it was made: `../../../references/films.md`.

- Copy measured here: 1920x1080, 60 fps, 5.00 s, with sound
- Sudden changes (cuts, flashes, very fast moves; marked "cut" on the picture): 3.50
- Sound hits: 0.49, 0.98, 1.48, 2.00, 2.50, 3.50, 3.75, 4.00, 4.25

| From (s) | Main colours, by area | Movement | Loudness | Hits |
|---|---|---|---|---|
| 0.0 | #1f2ee6 91% | still (0.1) | -16 dB | 0.49 |
| 0.5 | #1f2ee6 91% | slow (0.4) | -13 dB | 0.98 |
| 1.0 | #1f2ee6 90% | slow (0.6) | -13 dB | 1.48 |
| 1.5 | #1f2ee6 77% #fcbdd6 13% #6e6de0 4% #9ca3e3 3% | slow (0.8) | -13 dB | 2.00 |
| 2.0 | #202ee6 71% #eacfe6 8% #a11949 8% #ee4035 7% #8287e0 5% | slow (1.4) | -13 dB | 2.50 |
| 2.5 | #1f2ee6 87% #efafc3 4% #ad2650 3% #e65253 3% | moving (2.3) | -13 dB |  |
| 3.0 | #2f32dc 26% #991e54 21% #e13a3d 19% #f1c0d7 18% #dc788c 16% | fast (24.1) | -12 dB |  |
| 3.5 | #fcc1db 90% #4443d7 3% | moving (1.5) | -12 dB | 3.50 3.75 4.00 |
| 4.0 | #fcc1db 90% #a388e0 3% | slow (0.3) | -12 dB | 4.25 |
| 4.5 | #fcc1db 90% #7a6ade 4% #b393e0 3% | still (0.1) | -23 dB |  |

Measured by `kit/read_film.py`. Movement is the middle value of the change in brightness between frames (0 to 255). Hits are sudden rises in the sound, so soft or bowed notes can be missed.
