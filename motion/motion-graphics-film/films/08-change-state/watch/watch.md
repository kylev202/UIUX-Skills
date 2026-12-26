# 08-change-state

SOLID cracks and melts into LIQUID, boils into GAS, flashes into LIGHT.

Look at `watch.webp` first: frames every 0.125 s, read left to right, with their sound underneath. `film.mp4` is a small copy that plays. How it was made: `../../../references/films.md`.

- Copy measured here: 1920x1080, 30 fps, 5.00 s, with sound
- Sudden changes (cuts, flashes, very fast moves; marked "cut" on the picture): 0.03, 3.50
- Sound hits: 2.25, 4.75

| From (s) | Main colours, by area | Movement | Loudness | Hits |
|---|---|---|---|---|
| 0.0 | #181e27 43% #293241 24% #444b5e 16% #777c8b 11% #a1a7b4 5% | moving (2.3) | -10 dB |  |
| 0.5 | #191e27 41% #353440 22% #675459 17% #e2c6b0 10% #ad8a80 9% | moving (3.2) | -18 dB |  |
| 1.0 | #201720 47% #4a2f3e 20% #975e55 15% #ddaa82 11% #e8cdbf 6% | fast (6.4) | -12 dB |  |
| 1.5 | #211821 45% #413244 24% #746176 14% #a395a8 9% #c8c0cf 8% | fast (6.0) | -18 dB |  |
| 2.0 | #201620 45% #3d2c40 24% #6a526c 12% #94829a 11% #c1b5c8 8% | moving (2.7) | -13 dB | 2.25 |
| 2.5 | #221728 29% #c6b7c5 26% #b092a9 19% #46304b 15% #7c627a 11% | fast (5.8) | -17 dB |  |
| 3.0 | #22162e 44% #b893b0 16% #442d51 16% #cbbbca 15% #7e5c7f 9% | moving (4.1) | -15 dB |  |
| 3.5 | #221818 37% #f3efe8 21% #5e473c 17% #9c836f 13% #cfbeaa 12% | moving (3.8) | -8 dB |  |
| 4.0 | #191115 36% #513c33 19% #f4efe9 18% #cab8a4 14% #927864 13% | moving (3.5) | -14 dB |  |
| 4.5 | #160f13 41% #473631 18% #f3eee8 17% #c5b4a1 13% #8a7363 11% | slow (1.4) | -20 dB | 4.75 |

Measured by `kit/read_film.py`. Movement is the middle value of the change in brightness between frames (0 to 255). Hits are sudden rises in the sound, so soft or bowed notes can be missed.
