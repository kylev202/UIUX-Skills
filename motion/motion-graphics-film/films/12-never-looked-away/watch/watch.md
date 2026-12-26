# 12-never-looked-away

An orange dot is a ball, a sun, a basketball, a pendulum, a passenger, a record label, a planet and a drain; its whole path was an eye.

Look at `watch.webp` first: frames every 0.5 s, read left to right, with their sound underneath. `film.mp4` is a small copy that plays. How it was made: `../../../references/films.md`.

- Copy measured here: 1920x1080, 60 fps, 14.00 s, with sound
- Sudden changes (cuts, flashes, very fast moves; marked "cut" on the picture): 2.00, 2.90, 4.00, 5.88, 7.00, 7.82, 9.00
- Sound hits: 0.99, 1.50, 1.75, 2.00, 2.25, 2.50, 2.75, 2.99, 3.25, 3.50, 3.75, 3.94, 4.50, 4.75, 5.00, 5.25, 5.50, 5.89, 6.50, 6.75, 7.25, 7.50, 8.25, 8.50, 8.75, 8.99, 11.49, 12.10, 12.36

| From (s) | Main colours, by area | Movement | Loudness | Hits |
|---|---|---|---|---|
| 0.0 | #eee6cc 71% #e1cb9e 13% #3d8eaf 8% #1c1e2c 6% | still (0.0) | -28 dB |  |
| 0.5 | #eee6cc 72% #dfca9e 14% #3180a2 5% #1b1d2b 5% #60a6be 4% | still (0.2) | -25 dB | 0.99 |
| 1.0 | #eee6cc 70% #dfcb9f 14% #1b1d2b 6% #3083a6 5% #64a5bb 4% | still (0.2) | -16 dB | 1.50 |
| 1.5 | #eee6cc 71% #dfcb9f 14% #1b1d2b 6% #3180a2 5% #60a5bc 4% | still (0.1) | -17 dB | 1.75 2.00 |
| 2.0 | #0b696c 50% #04383e 20% #064f55 16% #1e857c 14% | slow (0.6) | -14 dB | 2.25 2.50 |
| 2.5 | #0b696c 50% #04383e 20% #064f55 16% #1e857c 14% | slow (0.6) | -15 dB | 2.75 2.99 |
| 3.0 | #c6b4ed 94% | still (0.1) | -13 dB | 3.25 |
| 3.5 | #c6b4ed 94% | still (0.1) | -13 dB | 3.50 3.75 3.94 |
| 4.0 | #edbf2d 87% #f7f3ea 7% | slow (0.6) | -14 dB | 4.50 |
| 4.5 | #edbf2d 87% #f7f4ea 7% | slow (1.3) | -14 dB | 4.75 5.00 |
| 5.0 | #edbf2d 87% #f7f4ea 7% | slow (1.3) | -13 dB | 5.25 5.50 |
| 5.5 | #edbf2d 87% #f7f3ea 7% | slow (1.0) | -13 dB | 5.89 |
| 6.0 | #daebed 74% #b3cce6 19% #d09aa8 4% | slow (0.3) | -13 dB |  |
| 6.5 | #daebed 74% #b3cce6 19% #ce99a6 4% | slow (0.6) | -13 dB | 6.50 6.75 |
| 7.0 | #ee98af 62% #1e1e2e 24% #ede4ce 9% #a87b8a 3% | slow (0.3) | -13 dB | 7.25 7.50 |
| 7.5 | #ee98af 62% #1e1e2e 24% #ede4ce 9% #a97a88 3% | slow (0.3) | -13 dB |  |
| 8.0 | #19275f 87% | slow (0.6) | -14 dB | 8.25 |
| 8.5 | #1a2860 97% | slow (0.6) | -14 dB | 8.50 8.75 8.99 |
| 9.0 | #97d4bf 43% #55b19f 28% #2c8d83 14% #77c0ad 14% | fast (11.5) | -13 dB |  |
| 9.5 | #97d4bf 40% #56b2a0 28% #79c3b0 15% #2d8d83 15% | fast (23.5) | -12 dB |  |
| 10.0 | #161726 99% | still (0.0) | -13 dB |  |
| 10.5 | #161726 97% | still (0.1) | -14 dB |  |
| 11.0 | #161726 90% #383236 3% | still (0.1) | -14 dB | 11.49 |
| 11.5 | #161726 89% #373e4b 4% #6a6d7c 4% | slow (0.8) | -17 dB |  |
| 12.0 | #161726 93% | slow (0.9) | -27 dB | 12.10 12.36 |
| 12.5 | #161726 89% #3c4253 5% #6d6f77 4% | still (0.1) | -10 dB |  |
| 13.0 | #161726 89% #3d4355 5% #71727a 3% | still (0.0) | -13 dB |  |
| 13.5 | #161726 89% #3f4456 5% #72747b 3% | still (0.0) | -19 dB |  |

Measured by `kit/read_film.py`. Movement is the middle value of the change in brightness between frames (0 to 255). Hits are sudden rises in the sound, so soft or bowed notes can be missed.
