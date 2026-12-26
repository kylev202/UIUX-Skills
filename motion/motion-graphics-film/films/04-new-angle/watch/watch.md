# 04-new-angle

One stacked sculpture reads "?" from the front and "!" from the side; then a field of them turns together.

Look at `watch.webp` first: frames every 0.125 s, read left to right, with their sound underneath. `film.mp4` is a small copy that plays. How it was made: `../../../references/films.md`.

- Copy measured here: 1920x1080, 60 fps, 5.00 s, with sound
- Sudden changes (cuts, flashes, very fast moves; marked "cut" on the picture): none found
- Sound hits: 0.99, 2.50, 3.50, 3.98, 4.50

| From (s) | Main colours, by area | Movement | Loudness | Hits |
|---|---|---|---|---|
| 0.0 | #f6977c 84% #df765a 10% | moving (2.7) | -19 dB |  |
| 0.5 | #f09072 51% #7057a7 5% | slow (0.7) | -18 dB | 0.99 |
| 1.0 | #f09072 55% #6c57bb 5% | still (0.2) | -12 dB |  |
| 1.5 | #e18ea4 48% #5f64e4 29% #ed8e86 16% #a178d1 4% | moving (2.1) | -18 dB |  |
| 2.0 | #4c5fea 94% | still (0.2) | -12 dB |  |
| 2.5 | #ed9088 62% #6652bb 14% #cf6d65 9% #945e92 8% #c180c3 6% | fast (5.5) | -13 dB | 2.50 |
| 3.0 | #f09183 35% #6e56b7 26% #ac7cba 20% #c4717b 11% #6361e2 8% | moving (3.2) | -12 dB |  |
| 3.5 | #4f5cea 49% #514dbb 19% #be6c78 15% #88568a 13% #a291cb 4% | moving (2.5) | -13 dB | 3.50 3.98 |
| 4.0 | #505dea 45% #5c52b9 18% #bf707b 17% #925883 15% #9d9bdc 6% | slow (0.5) | -11 dB |  |
| 4.5 | #505dea 44% #5b52bb 18% #c06f7b 17% #915986 16% #a1a0de 5% | slow (0.5) | -14 dB | 4.50 |

Measured by `kit/read_film.py`. Movement is the middle value of the change in brightness between frames (0 to 255). Hits are sudden rises in the sound, so soft or bowed notes can be missed.
