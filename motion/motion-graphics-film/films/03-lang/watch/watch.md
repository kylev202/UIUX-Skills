# 03-lang

A gold drop falls on dark lacquer; from its ripple the lacquer wears away to a mountain lake, a gold-leaf moon rises and cranes cross it: "Lặng" (still).

Look at `watch.webp` first: frames every 0.125 s, read left to right, with their sound underneath. `film.mp4` is a small copy that plays. How it was made: `../../../references/films.md`.

- Copy measured here: 1920x1080, 60 fps, 5.00 s, with sound
- Sudden changes (cuts, flashes, very fast moves; marked "cut" on the picture): none found
- Sound hits: 0.80, 4.10

| From (s) | Main colours, by area | Movement | Loudness | Hits |
|---|---|---|---|---|
| 0.0 | #150909 35% #31120f 22% | still (0.1) | -27 dB |  |
| 0.5 | #190b0a 38% #391613 12% | still (0.2) | -15 dB | 0.80 |
| 1.0 | #0f0707 37% #2b120f 18% | slow (0.4) | -15 dB |  |
| 1.5 | #130a0a 43% #2b1915 23% #38352c 17% #4c5042 12% #868f72 4% | moving (1.7) | -15 dB |  |
| 2.0 | #171917 42% #2f312b 29% #455044 17% #6f7a65 8% #b6ac86 5% | moving (1.7) | -12 dB |  |
| 2.5 | #1b1c19 31% #36362d 29% #545545 20% #7b7c62 13% #bcb28b 7% | slow (1.3) | -12 dB |  |
| 3.0 | #1d1e1b 32% #3a3a30 28% #585746 22% #757a61 11% #bbb08a 7% | slow (1.0) | -14 dB |  |
| 3.5 | #1e1f1b 35% #3d3d32 30% #5d5c49 22% #77846c 7% #beb28b 6% | slow (0.6) | -14 dB |  |
| 4.0 | #1c1d1a 32% #3b3b30 28% #595946 24% #777d65 9% #bcb189 6% | slow (0.4) | -16 dB | 4.10 |
| 4.5 | #1c1d1a 31% #3a392f 26% #555443 23% #6e745c 12% #b6ad88 8% | slow (0.4) | -26 dB |  |

Measured by `kit/read_film.py`. Movement is the middle value of the change in brightness between frames (0 to 255). Hits are sudden rises in the sound, so soft or bowed notes can be missed.
