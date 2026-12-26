# 13-made-of-watching

The same idea with no scenes: big shapes roll, press and spin, and turn out to be the parts of an eye.

Look at `watch.webp` first: frames every 0.5 s, read left to right, with their sound underneath. `film.mp4` is a small copy that plays. How it was made: `../../../references/films.md`.

- Copy measured here: 1920x1080, 60 fps, 14.00 s, with sound
- Sudden changes (cuts, flashes, very fast moves; marked "cut" on the picture): 3.52, 9.05
- Sound hits: 1.62, 1.75, 1.87, 2.00, 2.12, 2.25, 2.37, 2.50, 2.98, 3.50, 4.00, 5.00, 5.50, 6.00, 6.50, 7.00, 7.50, 8.46, 10.00, 10.50, 11.50, 12.28

| From (s) | Main colours, by area | Movement | Loudness | Hits |
|---|---|---|---|---|
| 0.0 | #2c52eb 53% #e8e1ec 44% | still (0.0) | -22 dB |  |
| 0.5 | #2c52eb 58% #e8e1ec 38% | moving (1.6) | -21 dB |  |
| 1.0 | #2c52eb 47% #e7e1ec 29% #f999bc 21% | slow (0.6) | -13 dB |  |
| 1.5 | #2c52eb 45% #e8e1ec 32% #f999bb 19% | slow (0.9) | -15 dB | 1.62 1.75 1.87 2.00 |
| 2.0 | #e7e0ec 38% #2d52e9 31% #f99abc 28% | slow (1.0) | -12 dB | 2.12 2.25 2.37 2.50 |
| 2.5 | #e8e1ec 33% #2f52e7 30% #f999bc 23% #c3b7e4 13% | slow (0.7) | -13 dB | 2.98 |
| 3.0 | #f897b8 30% #e8e1ec 28% #3153e5 20% #c4b8e3 18% #291f3b 4% | still (0.0) | -12 dB |  |
| 3.5 | #d4d6eb 50% #efb91b 18% #f699ba 13% #395255 12% #3556e0 7% | slow (0.4) | -13 dB | 3.50 |
| 4.0 | #dcd1e4 49% #f0bb1d 31% #189b72 8% #59223c 7% #3555e2 6% | fast (5.2) | -12 dB | 4.00 |
| 4.5 | #fac318 63% | still (0.1) | -21 dB | 5.00 |
| 5.0 | #f9c319 39% #fa9aba 33% #2c52eb 26% | slow (0.5) | -9 dB |  |
| 5.5 | #fa9abb 41% #2e53ea 33% #f9c318 21% #f0e8f4 3% | slow (0.8) | -13 dB | 5.50 6.00 |
| 6.0 | #f8c219 74% #129c72 14% #2f53e8 6% #fa9bb4 5% | slow (0.8) | -11 dB |  |
| 6.5 | #f9c218 73% #179a73 13% #2f54e8 6% #e7a6bf 5% | moving (1.5) | -12 dB | 6.50 |
| 7.0 | #f8c319 74% #1c916d 14% #e1a3ba 6% #3156e8 5% | moving (4.3) | -13 dB | 7.00 |
| 7.5 | #f8ba1b 68% #18765f 13% #ed9daa 6% #9ad2e3 6% #3054e6 6% | moving (3.8) | -13 dB | 7.50 |
| 8.0 | #f7b71b 65% #1b1526 15% #9dd4e9 7% #eea1ac 7% #3154e5 6% | fast (6.2) | -12 dB | 8.46 |
| 8.5 | #110f27 99% | still (0.0) | -11 dB |  |
| 9.0 | #2e53e9 37% #f99aba 36% #f7c01c 22% #1d1530 5% | moving (1.6) | -19 dB |  |
| 9.5 | #2d53eb 33% #f89bbc 33% #f1eff7 16% #196f5f 13% #f4ac23 6% | slow (0.7) | -12 dB |  |
| 10.0 | #f89aba 33% #2e54e8 28% #ddeaf4 17% #265958 15% #f49227 6% | still (0.2) | -11 dB | 10.00 |
| 10.5 | #f89aba 33% #2d53e8 27% #deebf4 19% #265557 15% #f49127 6% | still (0.1) | -14 dB | 10.50 |
| 11.0 | #f699b8 31% #2e53e9 27% #dceaf4 18% #36585c 18% #f38f27 6% | slow (0.7) | -15 dB |  |
| 11.5 | #f397b6 32% #2e53e8 27% #dceaf4 18% #31585a 17% #f28e27 6% | still (0.1) | -15 dB | 11.50 |
| 12.0 | #eda1bf 39% #2d53e8 33% #f8be20 13% #ce5452 8% #373b51 7% | slow (0.4) | -20 dB | 12.28 |
| 12.5 | #f396b6 32% #2d53e8 26% #dde9f3 18% #30595b 18% #f38e26 6% | still (0.1) | -9 dB |  |
| 13.0 | #f296b6 32% #2d53e8 26% #dce9f3 18% #2f595a 18% #f18c26 6% | still (0.1) | -11 dB |  |
| 13.5 | #f397b6 32% #2d52e9 26% #315a5c 19% #dce9f3 19% #f58e24 5% | still (0.1) | -16 dB |  |

Measured by `kit/read_film.py`. Movement is the middle value of the change in brightness between frames (0 to 255). Hits are sudden rises in the sound, so soft or bowed notes can be missed.
