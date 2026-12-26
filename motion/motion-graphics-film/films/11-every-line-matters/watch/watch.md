# 11-every-line-matters

A line drawing fills with flat colour, turns into a model that comes apart, becomes metal and leather as a slanted line passes, and closes again; it ends half drawing, half camera.

Look at `watch.webp` first: frames every 0.125 s, read left to right, with their sound underneath. `film.mp4` is a small copy that plays. How it was made: `../../../references/films.md`.

- Copy measured here: 1920x1080, 30 fps, 5.00 s, with sound
- Sudden changes (cuts, flashes, very fast moves; marked "cut" on the picture): 2.77, 4.00
- Sound hits: 1.23, 1.35, 2.00, 4.00

| From (s) | Main colours, by area | Movement | Loudness | Hits |
|---|---|---|---|---|
| 0.0 | #efe7d9 60% | slow (0.4) | -20 dB |  |
| 0.5 | #f0e8da 58% #d4cfc8 7% #c4bdbb 4% | still (0.2) | -19 dB |  |
| 1.0 | #eee6d9 62% #eb5f39 15% #d4d1cc 13% #adabaf 5% #b78981 4% | slow (1.1) | -13 dB | 1.23 1.35 |
| 1.5 | #efe7da 64% #e4c5b7 12% #bebcc2 10% #d5d3d0 8% #a6aab7 6% | moving (4.4) | -14 dB |  |
| 2.0 | #eee6d9 61% #c4c1bd 16% #a9a8a9 15% #8c8a8d 7% | fast (7.2) | -13 dB | 2.00 |
| 2.5 | #ece4d6 33% #124852 24% #1c666f 18% #afaca9 17% #73655e 7% | fast (11.6) | -14 dB |  |
| 3.0 | #134d56 54% #21676e 30% #262424 7% #7a7d7d 5% #a93c1c 5% | fast (5.1) | -13 dB |  |
| 3.5 | #16464e 30% #bf4624 26% #696261 19% #1d1b21 13% #a4a3a2 12% | fast (21.1) | -13 dB | 4.00 |
| 4.0 | #e8e2d6 47% #16727d 20% #0e3f46 19% #1a1f24 8% #80645c 7% | fast (7.6) | -11 dB |  |
| 4.5 | #eae3d7 48% #0c343b 22% #13707b 20% #a7b0b0 5% #85584e 5% | slow (0.6) | -14 dB |  |

Measured by `kit/read_film.py`. Movement is the middle value of the change in brightness between frames (0 to 255). Hits are sudden rises in the sound, so soft or bowed notes can be missed.
