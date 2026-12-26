# 07-jump-in

A nervous character looks at a big red button, hesitates, jumps on it, and the room lights up.

Look at `watch.webp` first: frames every 0.125 s, read left to right, with their sound underneath. `film.mp4` is a small copy that plays. How it was made: `../../../references/films.md`.

- Copy measured here: 1920x1080, 24 fps, 5.00 s, with sound
- Sudden changes (cuts, flashes, very fast moves; marked "cut" on the picture): 3.17
- Sound hits: 0.62, 0.94, 1.25, 3.12, 3.28, 3.59, 3.75, 3.90, 4.06, 4.21

| From (s) | Main colours, by area | Movement | Loudness | Hits |
|---|---|---|---|---|
| 0.0 | #705063 29% #532d3f 29% #8e697d 23% #441424 15% #105370 5% | slow (0.4) | -25 dB |  |
| 0.5 | #491d2e 31% #76576b 27% #5c3b4e 21% #946d80 16% #0e506b 5% | slow (0.8) | -17 dB | 0.62 0.94 |
| 1.0 | #735266 28% #553143 27% #461728 20% #906a7e 20% #0d506b 5% | slow (0.3) | -21 dB | 1.25 |
| 1.5 | #532f40 29% #715064 28% #8e697d 22% #441526 17% #0e526f 5% | slow (0.9) | -37 dB |  |
| 2.0 | #491d2e 31% #75556a 26% #5c394c 22% #936b7f 17% #0e5775 4% | slow (1.1) | -23 dB |  |
| 2.5 | #532b3c 38% #421425 23% #6d4b5e 19% #8f6a7e 16% #0b4a65 3% | moving (3.9) | -18 dB |  |
| 3.0 | #c16952 33% #f1a37e 26% #ac5840 24% #da836b 14% #41847b 3% | fast (5.1) | -11 dB | 3.12 3.28 |
| 3.5 | #dd7659 34% #f4aa83 25% #c66649 24% #e88d6e 12% #519181 4% | moving (2.2) | -13 dB | 3.59 3.75 3.90 |
| 4.0 | #dd7a5c 35% #f3a680 29% #c56448 26% #672931 5% #419a8b 5% | slow (1.5) | -12 dB | 4.06 4.21 |
| 4.5 | #de7a5c 34% #f2a681 29% #c56549 27% #662b33 5% #4d9687 4% | slow (0.3) | -16 dB |  |

Measured by `kit/read_film.py`. Movement is the middle value of the change in brightness between frames (0 to 255). Hits are sudden rises in the sound, so soft or bowed notes can be missed.
