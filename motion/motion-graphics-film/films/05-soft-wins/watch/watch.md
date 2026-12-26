# 05-soft-wins

A balloon lands on nails, and the nails bend.

Look at `watch.webp` first: frames every 0.125 s, read left to right, with their sound underneath. `film.mp4` is a small copy that plays. How it was made: `../../../references/films.md`.

- Copy measured here: 1920x1080, 30 fps, 5.00 s, with sound
- Sudden changes (cuts, flashes, very fast moves; marked "cut" on the picture): none found
- Sound hits: 0.49, 0.99, 1.50, 2.50, 2.75, 3.25, 3.75, 4.25

| From (s) | Main colours, by area | Movement | Loudness | Hits |
|---|---|---|---|---|
| 0.0 | #9981e8 37% #846ecf 25% #7461b7 20% #5a4d89 11% #3b2e69 7% | moving (3.6) | -26 dB | 0.49 |
| 0.5 | #9b83ea 47% #8972d7 23% #7965bf 14% #5e528e 9% #413470 7% | moving (1.8) | -18 dB | 0.99 |
| 1.0 | #9a82e9 58% #866ed3 23% #493d78 9% #705a9c 8% | moving (2.3) | -14 dB | 1.50 |
| 1.5 | #9981e7 53% #846ac5 14% #4d3f7f 12% #a81542 11% #bd285d 10% | moving (2.3) | -13 dB |  |
| 2.0 | #9c84e9 34% #b91c46 29% #8d73d8 18% #443370 10% #6e5498 9% | moving (2.3) | -26 dB | 2.50 |
| 2.5 | #9379df 45% #aa91ec 18% #e22c30 14% #533b7f 11% #aa1a46 11% | fast (6.5) | -11 dB | 2.75 |
| 3.0 | #a087ea 57% #836ad0 26% #58478e 6% #c5315a 6% #d62026 6% | fast (5.4) | -13 dB | 3.25 |
| 3.5 | #957ce4 43% #ac94ef 21% #745cbe 19% #d12a3e 11% #482f75 7% | moving (2.9) | -11 dB | 3.75 |
| 4.0 | #a289ec 45% #8b71d7 21% #6c55b4 15% #d22a3d 11% #422c75 8% | slow (1.4) | -11 dB | 4.25 |
| 4.5 | #947be3 39% #ac94ef 21% #7159b9 19% #d1293d 12% #412c76 9% | slow (0.4) | -15 dB |  |

Measured by `kit/read_film.py`. Movement is the middle value of the change in brightness between frames (0 to 255). Hits are sudden rises in the sound, so soft or bowed notes can be missed.
