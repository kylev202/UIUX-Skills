# 09-change-state-cartoon

The same four words as one cartoon character with a changing face.

Look at `watch.webp` first: frames every 0.125 s, read left to right, with their sound underneath. `film.mp4` is a small copy that plays. How it was made: `../../../references/films.md`.

- Copy measured here: 1920x1080, 30 fps, 5.00 s, with sound
- Sudden changes (cuts, flashes, very fast moves; marked "cut" on the picture): 1.17, 3.47
- Sound hits: 0.12, 0.24, 0.37, 0.49, 0.74, 1.07, 1.75, 2.00, 2.25, 3.25, 3.37, 4.00

| From (s) | Main colours, by area | Movement | Loudness | Hits |
|---|---|---|---|---|
| 0.0 | #fb6f4f 57% #ce402e 28% #b3e7f6 7% #6c98bc 5% #605570 3% | fast (7.9) | -11 dB | 0.12 0.24 0.37 0.49 |
| 0.5 | #fb6f4f 49% #d1402e 25% #b6e7f5 12% #5e96c1 7% #645974 6% | fast (7.0) | -15 dB | 0.74 |
| 1.0 | #fcc32c 48% #e4911c 27% #3da8ea 14% #3c6a8e 6% #f5eeda 5% | fast (7.2) | -16 dB | 1.07 |
| 1.5 | #fbc32b 45% #ef971a 27% #3ba6e8 19% #356d99 6% #746e51 4% | moving (3.4) | -18 dB | 1.75 2.00 |
| 2.0 | #fbc32b 47% #ef9619 24% #39a3e6 16% #456d86 7% #a27731 7% | fast (6.1) | -12 dB | 2.25 |
| 2.5 | #f7f6fa 33% #219893 30% #14716e 29% #597388 4% #ababbf 4% | fast (18.4) | -18 dB |  |
| 3.0 | #229a94 53% #156f6d 28% #f4f4f8 12% #758399 4% #bdbbcd 3% | fast (8.2) | -13 dB | 3.25 3.37 |
| 3.5 | #f99a26 54% #aa4e35 14% #ec548e 13% #6a37d8 12% #f2d3b6 8% | fast (8.7) | -12 dB |  |
| 4.0 | #f58c21 35% #ac4337 17% #e55a8e 16% #f5d676 16% #6636d8 15% | fast (5.1) | -13 dB | 4.00 |
| 4.5 | #f79b25 42% #ad4537 17% #6836da 17% #e6598d 15% #f3d0b0 9% | slow (1.5) | -25 dB |  |

Measured by `kit/read_film.py`. Movement is the middle value of the change in brightness between frames (0 to 255). Hits are sudden rises in the sound, so soft or bowed notes can be missed.
